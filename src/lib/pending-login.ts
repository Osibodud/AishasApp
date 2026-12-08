// Remembers that a sign-in code has been sent, so the person can pop over to
// their email app and come back to the code step. iOS often reloads an
// installed app after it has been in the background, which would otherwise
// drop them back on the email screen. Kept only for the life of the code.

const KEY = 'bb-pending-login'
const MAX_AGE_MS = 10 * 60 * 1000

interface Pending {
  email: string
  at: number
}

export function savePendingLogin(email: string): void {
  try {
    const value: Pending = { email, at: Date.now() }
    localStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    // Storage can be unavailable (private mode); the form still works without it.
  }
}

export function loadPendingLogin(): string | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'email' in parsed &&
      'at' in parsed &&
      typeof parsed.email === 'string' &&
      typeof parsed.at === 'number' &&
      Date.now() - parsed.at < MAX_AGE_MS
    ) {
      return parsed.email
    }
    localStorage.removeItem(KEY)
  } catch {
    // Treat unreadable data as nothing pending.
  }
  return null
}

export function clearPendingLogin(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing to clear.
  }
}
