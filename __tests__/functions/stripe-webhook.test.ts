import { describe, expect, it, vi } from 'vitest'
import {
  handleWebhook,
  verifySignature,
  type PaidUsersStore,
} from '../../supabase/functions/stripe-webhook/handler'

const SECRET = 'whsec_test_secret'
const NOW = 1_800_000_000

async function sign(body: string, timestamp = NOW, secret = SECRET): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`${timestamp}.${body}`))
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, '0')).join('')
  return `t=${timestamp},v1=${hex}`
}

function makeStore() {
  const store: PaidUsersStore = {
    grant: vi.fn().mockResolvedValue(undefined),
    revoke: vi.fn().mockResolvedValue(undefined),
  }
  return store
}

async function send(event: unknown, store = makeStore(), header?: string | null) {
  const rawBody = JSON.stringify(event)
  const signatureHeader = header === undefined ? await sign(rawBody) : header
  const result = await handleWebhook({
    rawBody,
    signatureHeader,
    secret: SECRET,
    nowSeconds: NOW,
    store,
  })
  return { result, store }
}

const evt = (type: string, object: unknown) => ({ id: 'evt_1', type, data: { object } })
const paidSession = {
  mode: 'payment',
  payment_status: 'paid',
  payment_intent: 'pi_1',
  customer_details: { email: 'Aisha@Example.COM ' },
}

describe('signature verification', () => {
  it('rejects a missing header without touching the store', async () => {
    const { result, store } = await send(
      evt('checkout.session.completed', paidSession),
      makeStore(),
      null,
    )
    expect(result.status).toBe(400)
    expect(store.grant).not.toHaveBeenCalled()
  })

  it('rejects a signature made with the wrong secret', async () => {
    const body = JSON.stringify(evt('checkout.session.completed', paidSession))
    const { result, store } = await send(
      evt('checkout.session.completed', paidSession),
      makeStore(),
      await sign(body, NOW, 'whsec_other'),
    )
    expect(result.status).toBe(400)
    expect(store.grant).not.toHaveBeenCalled()
  })

  it('rejects a tampered body', async () => {
    const original = JSON.stringify(evt('checkout.session.completed', paidSession))
    const header = await sign(original)
    const store = makeStore()
    const result = await handleWebhook({
      rawBody: original.replace('pi_1', 'pi_2'),
      signatureHeader: header,
      secret: SECRET,
      nowSeconds: NOW,
      store,
    })
    expect(result.status).toBe(400)
    expect(store.grant).not.toHaveBeenCalled()
  })

  it('rejects a stale timestamp (replay)', async () => {
    const body = 'x'
    expect(await verifySignature(body, await sign(body, NOW - 301), SECRET, NOW)).toBe(false)
    expect(await verifySignature(body, await sign(body, NOW - 299), SECRET, NOW)).toBe(true)
  })

  it('accepts when any v1 signature matches', async () => {
    const body = 'x'
    const good = (await sign(body)).split(',v1=')[1]
    expect(await verifySignature(body, `t=${NOW},v1=deadbeef,v1=${good}`, SECRET, NOW)).toBe(true)
  })

  it('rejects malformed headers', async () => {
    for (const h of ['', 'garbage', 't=abc,v1=00', `t=${NOW}`]) {
      expect(await verifySignature('x', h, SECRET, NOW)).toBe(false)
    }
  })
})

describe('purchase', () => {
  it('inserts a trimmed, lowercased email with the payment intent', async () => {
    const { result, store } = await send(evt('checkout.session.completed', paidSession))
    expect(result.status).toBe(200)
    expect(store.grant).toHaveBeenCalledWith('aisha@example.com', 'pi_1')
  })

  it('falls back to customer_email when customer_details has none', async () => {
    const session = { ...paidSession, customer_details: null, customer_email: ' B@C.com' }
    const { store } = await send(evt('checkout.session.completed', session))
    expect(store.grant).toHaveBeenCalledWith('b@c.com', 'pi_1')
  })

  it('ignores unpaid sessions', async () => {
    const { result, store } = await send(
      evt('checkout.session.completed', { ...paidSession, payment_status: 'unpaid' }),
    )
    expect(result.status).toBe(200)
    expect(store.grant).not.toHaveBeenCalled()
  })

  it('ignores non-payment modes (e.g. subscription)', async () => {
    const { store } = await send(
      evt('checkout.session.completed', { ...paidSession, mode: 'subscription' }),
    )
    expect(store.grant).not.toHaveBeenCalled()
  })

  it('returns 422 (visible failure) when a paid checkout has no email', async () => {
    const { result, store } = await send(
      evt('checkout.session.completed', { ...paidSession, customer_details: null }),
    )
    expect(result.status).toBe(422)
    expect(store.grant).not.toHaveBeenCalled()
  })

  it('returns 500 so Stripe retries when the database fails', async () => {
    const store = makeStore()
    vi.mocked(store.grant).mockRejectedValue(new Error('db down'))
    const { result } = await send(evt('checkout.session.completed', paidSession), store)
    expect(result.status).toBe(500)
  })
})

describe('refund and dispute', () => {
  it('a full refund revokes by payment intent', async () => {
    const { result, store } = await send(
      evt('charge.refunded', { refunded: true, payment_intent: 'pi_1' }),
    )
    expect(result.status).toBe(200)
    expect(store.revoke).toHaveBeenCalledWith('pi_1')
  })

  it('a partial refund keeps access', async () => {
    const { result, store } = await send(
      evt('charge.refunded', { refunded: false, payment_intent: 'pi_1' }),
    )
    expect(result.status).toBe(200)
    expect(store.revoke).not.toHaveBeenCalled()
  })

  it('a dispute revokes by payment intent', async () => {
    const { store } = await send(evt('charge.dispute.created', { payment_intent: 'pi_9' }))
    expect(store.revoke).toHaveBeenCalledWith('pi_9')
  })

  it('returns 422 when a refund cannot be mapped to a buyer', async () => {
    const { result, store } = await send(
      evt('charge.refunded', { refunded: true, payment_intent: null }),
    )
    expect(result.status).toBe(422)
    expect(store.revoke).not.toHaveBeenCalled()
  })
})

describe('other input', () => {
  it('acknowledges unhandled event types without side effects', async () => {
    const { result, store } = await send(evt('customer.created', {}))
    expect(result.status).toBe(200)
    expect(store.grant).not.toHaveBeenCalled()
    expect(store.revoke).not.toHaveBeenCalled()
  })

  it('rejects a validly signed but malformed event', async () => {
    const { result } = await send({ nope: true })
    expect(result.status).toBe(400)
  })
})
