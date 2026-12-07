// Deno entry point. Logic lives in handler.ts (unit-tested). Deploy with --no-verify-jwt:
// Stripe calls this endpoint directly and does not send a Supabase JWT; the Stripe signature is the auth.
import { createClient } from '@supabase/supabase-js'
import { handleWebhook, type PaidUsersStore } from './handler.ts'

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 })

  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
  const url = Deno.env.get('SUPABASE_URL')
  // Server-side only. Never in the client bundle (§4, §16.3).
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('APP_SECRET_KEY')
  if (!secret || !url || !serviceKey) {
    console.error('stripe-webhook: missing STRIPE_WEBHOOK_SECRET / SUPABASE_URL / service key')
    return new Response('server misconfigured', { status: 500 })
  }

  const db = createClient(url, serviceKey, { auth: { persistSession: false } })
  const store: PaidUsersStore = {
    grant: async (email, paymentIntent) => {
      const { error } = await db
        .from('paid_users')
        .upsert(
          { email, purchase_platform: 'stripe', stripe_payment_intent: paymentIntent },
          { onConflict: 'email' },
        )
      if (error) throw error
    },
    revoke: async (paymentIntent) => {
      const { error } = await db
        .from('paid_users')
        .delete()
        .eq('stripe_payment_intent', paymentIntent)
      if (error) throw error
    },
  }

  const result = await handleWebhook({
    rawBody: await req.text(),
    signatureHeader: req.headers.get('stripe-signature'),
    secret,
    nowSeconds: Math.floor(Date.now() / 1000),
    store,
  })
  if (result.status >= 400) console.error(`stripe-webhook: ${result.status} ${result.body}`)
  return new Response(result.body, { status: result.status })
})
