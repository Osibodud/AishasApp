export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase()
}

/** Cheap shape check for enabling the submit button; Supabase is the real validator. */
export function isPlausibleEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}
