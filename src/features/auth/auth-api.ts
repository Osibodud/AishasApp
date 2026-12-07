import { isNotABuyerError } from '../../lib/otp'
import { getSupabase } from '../../lib/supabase'

export type SendResult = { ok: true } | { ok: false; reason: 'not-a-buyer' | 'error' }
export type VerifyResult = { ok: true } | { ok: false }

/** Callers pass an already-normalised email (src/lib/email.ts). */
export async function sendCode(email: string): Promise<SendResult> {
  try {
    const { error } = await getSupabase().auth.signInWithOtp({ email })
    if (!error) return { ok: true }
    return { ok: false, reason: isNotABuyerError(error.message) ? 'not-a-buyer' : 'error' }
  } catch {
    return { ok: false, reason: 'error' }
  }
}

export async function verifyCode(email: string, token: string): Promise<VerifyResult> {
  try {
    const { error } = await getSupabase().auth.verifyOtp({ email, token, type: 'email' })
    return error ? { ok: false } : { ok: true }
  } catch {
    return { ok: false }
  }
}
