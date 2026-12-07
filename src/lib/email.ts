// Re-exported so the Edge Function (supabase/functions/_shared) and the client share one implementation.
export { normaliseEmail } from '../../supabase/functions/_shared/email'

/** Cheap shape check for enabling the submit button; Supabase is the real validator. */
export function isPlausibleEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}
