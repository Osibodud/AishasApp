export type SessionCheck = 'ok' | 'sign-out' | 'grace'

/**
 * Single-device rule: the newest login owns `active_session_token`; every other device is signed out.
 * - offline: we can't know, so grace (re-checked on reconnect)
 * - remote empty: nobody has claimed yet, so ok (the caller claims it)
 * - otherwise this device's token must match, and a missing local token means it was never the active one
 */
export function compareSession(
  localToken: string | null,
  remoteToken: string | null,
  isOnline: boolean,
): SessionCheck {
  if (!isOnline) return 'grace'
  if (remoteToken === null) return 'ok'
  return localToken !== null && localToken === remoteToken ? 'ok' : 'sign-out'
}
