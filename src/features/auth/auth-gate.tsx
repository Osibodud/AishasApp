import { useEffect, useState, type ReactNode } from 'react'
import { useGuideStore } from '../../store/guide-store'
import { useSessionStore, type AuthStatus } from '../../store/session-store'
import { A2hsBanner } from './a2hs-banner'
import { AuthBackground } from './auth-background'
import { AuthBrand } from './auth-brand'
import { sendCode, verifyCode } from './auth-api'
import { LoginForm } from './login-form'
import { NonBuyerMessage } from './non-buyer-message'
import { Splash } from './splash'
import { Watermark } from './watermark'

// How long the background lingers under the fading-in app (matches the app's fade).
const LEAVE_MS = 700
// A fresh launch holds the loading screen this long, so it never just blinks past.
const LAUNCH_HOLD_MS = 2500
const LAUNCHED_KEY = 'bb-launched'

/**
 * True only on a true fresh launch (app hard-closed and reopened). sessionStorage survives the
 * page being reloaded after backgrounding, but not the app being closed, so a reload skips the hold.
 */
function isFreshLaunch(): boolean {
  try {
    if (sessionStorage.getItem(LAUNCHED_KEY)) return false
    sessionStorage.setItem(LAUNCHED_KEY, '1')
    return true
  } catch {
    return false
  }
}

export function AuthGate({ children }: { children: ReactNode }) {
  const status = useSessionStore((s) => s.status)
  const email = useSessionStore((s) => s.email)

  useEffect(() => useSessionStore.getState().start(), [])
  useEffect(() => {
    // Content is fetched only once the session is verified as paid.
    if (status === 'ready') void useGuideStore.getState().load()
  }, [status])

  // The pink background lives here, outside the per-status screens, so it keeps
  // running (instead of restarting and flashing) as the screens change.
  // Two smoothing rules:
  // - Right after a code is accepted ("checking"), the sign-in screen stays put
  //   instead of flashing the loading screen.
  // - When the app becomes ready, the background stays for a moment while the app fades
  //   in over it, instead of cutting straight to the app.
  const [prevStatus, setPrevStatus] = useState<AuthStatus>(status)
  const [lastWasSignedOut, setLastWasSignedOut] = useState(status === 'signed-out')
  const [leaving, setLeaving] = useState(false)
  const [holding, setHolding] = useState(isFreshLaunch)
  if (prevStatus !== status) {
    setPrevStatus(status)
    if (status === 'ready') setLeaving(true)
    if (status === 'signed-out') setLastWasSignedOut(true)
    else if (status !== 'checking') setLastWasSignedOut(false)
  }
  useEffect(() => {
    if (!holding) return
    const timer = window.setTimeout(() => setHolding(false), LAUNCH_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [holding])
  useEffect(() => {
    if (!leaving || holding) return
    const timer = window.setTimeout(() => setLeaving(false), LEAVE_MS)
    return () => window.clearTimeout(timer)
  }, [leaving, holding])

  // On a fresh launch the loading screen stays up for a minimum time. Someone who is
  // signed out goes straight to the form; no one is made to wait to sign in.
  const holdScreen =
    holding && (status === 'loading' || status === 'checking' || status === 'ready')
  const shown: AuthStatus = holdScreen
    ? 'loading'
    : status === 'checking' && lastWasSignedOut
      ? 'signed-out'
      : status
  return (
    <>
      {(status !== 'ready' || leaving || holdScreen) && <AuthBackground />}
      {screen(shown, email, children)}
    </>
  )
}

function screen(status: AuthStatus, email: string | null, children: ReactNode) {
  switch (status) {
    case 'loading':
    case 'checking':
      return <Splash />
    case 'signed-out':
      return (
        <main className="auth-screen">
          <A2hsBanner />
          <AuthBrand />
          <LoginForm onSendCode={sendCode} onVerify={verifyCode} />
        </main>
      )
    case 'blocked':
      return (
        <main className="auth-screen">
          <AuthBrand />
          <NonBuyerMessage>
            <button type="button" onClick={() => void useSessionStore.getState().signOut()}>
              Sign out
            </button>
          </NonBuyerMessage>
        </main>
      )
    case 'other-device':
      return (
        <main className="auth-screen">
          <AuthBrand />
          <div className="card auth-card" role="alert">
            <h2>Signed in on another device</h2>
            <p>
              Your account works on one device at a time. Signing in here will sign the other one
              out.
            </p>
            <button type="button" onClick={() => useSessionStore.getState().dismissOtherDevice()}>
              Sign in again here
            </button>
          </div>
        </main>
      )
    case 'error':
      return (
        <main className="auth-screen">
          <AuthBrand />
          <div className="card auth-card" role="alert">
            <p>We couldn’t check your access. Connect to the internet and try again.</p>
            <button type="button" onClick={() => void useSessionStore.getState().retry()}>
              Try again
            </button>
          </div>
        </main>
      )
    case 'ready':
      return (
        <>
          {children}
          <Watermark email={email} />
        </>
      )
  }
}
