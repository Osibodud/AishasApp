import { useEffect, type ReactNode } from 'react'
import { useGuideStore } from '../../store/guide-store'
import { useSessionStore } from '../../store/session-store'
import { A2hsBanner } from './a2hs-banner'
import { AuthBackground } from './auth-background'
import { AuthBrand } from './auth-brand'
import { sendCode, verifyCode } from './auth-api'
import { LoginForm } from './login-form'
import { NonBuyerMessage } from './non-buyer-message'
import { Splash } from './splash'
import { Watermark } from './watermark'

export function AuthGate({ children }: { children: ReactNode }) {
  const status = useSessionStore((s) => s.status)
  const email = useSessionStore((s) => s.email)

  useEffect(() => useSessionStore.getState().start(), [])
  useEffect(() => {
    // Content is fetched only once the session is verified as paid.
    if (status === 'ready') void useGuideStore.getState().load()
  }, [status])

  switch (status) {
    case 'loading':
    case 'checking':
      return <Splash />
    case 'signed-out':
      return (
        <main className="auth-screen">
          <AuthBackground />
          <A2hsBanner />
          <AuthBrand />
          <LoginForm onSendCode={sendCode} onVerify={verifyCode} />
        </main>
      )
    case 'blocked':
      return (
        <main className="auth-screen">
          <AuthBackground />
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
          <AuthBackground />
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
          <AuthBackground />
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
