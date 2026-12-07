import { newId } from '../lib/ids'
import { getSupabase } from '../lib/supabase'

// The one thing we persist besides Supabase's own session (§4): this device's single-device token.
const KEY = 'bfu-device-token'

export function readLocalToken(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null // storage blocked (e.g. private mode)
  }
}

export function clearLocalToken(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // nothing to clear if storage is blocked
  }
}

/** Makes this device the active one. True only if the server row was updated and the token stored. */
export async function claimDevice(userId: string): Promise<boolean> {
  const token = newId()
  const { data, error } = await getSupabase()
    .from('user_profiles')
    .update({ active_session_token: token })
    .eq('user_id', userId)
    .select('user_id')
  if (error || !data || data.length !== 1) return false
  try {
    localStorage.setItem(KEY, token)
  } catch {
    return false
  }
  return true
}

export type RemoteToken = { ok: true; token: string | null } | { ok: false }

export async function fetchRemoteToken(userId: string): Promise<RemoteToken> {
  const { data, error } = await getSupabase()
    .from('user_profiles')
    .select('active_session_token')
    .eq('user_id', userId)
    .maybeSingle()
  if (error || !data) return { ok: false }
  const token: unknown = data.active_session_token
  return { ok: true, token: typeof token === 'string' ? token : null }
}
