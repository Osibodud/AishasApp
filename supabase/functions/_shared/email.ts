/** Single source of truth for email normalisation: client, bouncer, and webhook all use this. */
export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase()
}
