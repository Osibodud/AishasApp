// Pure webhook logic: no Deno or Supabase imports, so it runs under Vitest in Node.
import { z } from 'zod'
import { normaliseEmail } from '../_shared/email.ts'

export interface PaidUsersStore {
  /** Idempotent: re-delivery of the same event must be harmless. */
  grant: (email: string, paymentIntent: string | null) => Promise<void>
  revoke: (paymentIntent: string) => Promise<void>
}

export interface WebhookResult {
  status: number
  body: string
}

const SIGNATURE_TOLERANCE_SECONDS = 300

const encoder = new TextEncoder()

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** Stripe scheme: header `t=<ts>,v1=<hmac>`; HMAC-SHA256 over `${t}.${rawBody}` keyed with the whsec_ secret. */
export async function verifySignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSeconds: number,
): Promise<boolean> {
  if (!header) return false
  const parts = header.split(',').map((p) => p.trim().split('='))
  const timestamp = parts.find(([k]) => k === 't')?.[1]
  const signatures = parts.flatMap(([k, v]) => (k === 'v1' && v ? [v] : []))
  if (!timestamp || signatures.length === 0) return false
  const ts = Number(timestamp)
  if (!Number.isFinite(ts) || Math.abs(nowSeconds - ts) > SIGNATURE_TOLERANCE_SECONDS) return false

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = toHex(
    await crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${rawBody}`)),
  )
  return signatures.some((s) => timingSafeEqual(s, mac))
}

const eventSchema = z.object({
  id: z.string(),
  type: z.string(),
  data: z.object({ object: z.unknown() }),
})
const sessionSchema = z.object({
  mode: z.string(),
  payment_status: z.string(),
  payment_intent: z.string().nullable().optional(),
  customer_details: z.object({ email: z.string().nullable().optional() }).nullable().optional(),
  customer_email: z.string().nullable().optional(),
})
const chargeSchema = z.object({
  refunded: z.boolean(),
  payment_intent: z.string().nullable().optional(),
})
const disputeSchema = z.object({ payment_intent: z.string().nullable().optional() })

const ok = (body: string): WebhookResult => ({ status: 200, body })
const reject = (status: number, body: string): WebhookResult => ({ status, body })

export interface HandleInput {
  rawBody: string
  signatureHeader: string | null
  secret: string
  nowSeconds: number
  store: PaidUsersStore
}

export async function handleWebhook(input: HandleInput): Promise<WebhookResult> {
  const { rawBody, signatureHeader, secret, nowSeconds, store } = input
  if (!(await verifySignature(rawBody, signatureHeader, secret, nowSeconds))) {
    return reject(400, 'invalid signature')
  }

  let json: unknown
  try {
    json = JSON.parse(rawBody)
  } catch {
    return reject(400, 'invalid json')
  }
  const event = eventSchema.safeParse(json)
  if (!event.success) return reject(400, 'invalid event')
  const { type } = event.data
  const object = event.data.data.object

  try {
    switch (type) {
      case 'checkout.session.completed': {
        const session = sessionSchema.safeParse(object)
        if (!session.success) return reject(422, 'unreadable checkout session')
        // Only one-off paid purchases grant access. Anything else is acknowledged and ignored.
        if (session.data.mode !== 'payment' || session.data.payment_status !== 'paid') {
          return ok('ignored: not a paid one-off checkout')
        }
        const raw = session.data.customer_details?.email ?? session.data.customer_email
        if (!raw) return reject(422, 'paid checkout has no customer email')
        await store.grant(normaliseEmail(raw), session.data.payment_intent ?? null)
        return ok('granted')
      }
      case 'charge.refunded': {
        const charge = chargeSchema.safeParse(object)
        if (!charge.success) return reject(422, 'unreadable charge')
        // `refunded` is true only for a FULL refund; partial refunds keep access.
        if (!charge.data.refunded) return ok('ignored: partial refund')
        if (!charge.data.payment_intent) return reject(422, 'refunded charge has no payment_intent')
        await store.revoke(charge.data.payment_intent)
        return ok('revoked')
      }
      case 'charge.dispute.created': {
        const dispute = disputeSchema.safeParse(object)
        if (!dispute.success) return reject(422, 'unreadable dispute')
        if (!dispute.data.payment_intent) return reject(422, 'dispute has no payment_intent')
        await store.revoke(dispute.data.payment_intent)
        return ok('revoked')
      }
      default:
        return ok('ignored: unhandled event type')
    }
  } catch {
    // 5xx makes Stripe retry, so a transient database error never silently drops a purchase.
    return reject(500, 'store error')
  }
}
