import { useEffect, type ReactNode } from 'react'
import { useGuideStore } from '../../store/guide-store'
import { useSessionStore } from '../../store/session-store'
import { A2hsBanner } from './a2hs-banner'
import { sendCode, verifyCode } from './auth-api'
import { LoginForm } from './login-form'
import { NonBuyerMessage } from './non-buyer-message'
import { Splash } from './splash'

export function AuthGate({ children }: { children: ReactNode }) {
  const status = useSessionStore((s) => s.status)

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
        <main>
          <h1>Beat for Us</h1>
          <A2hsBanner />
          <LoginForm onSendCode={sendCode} onVerify={verifyCode} />
        </main>
      )
    case 'blocked':
      return (
        <main>
          <h1>Beat for Us</h1>
          <NonBuyerMessage>
            <button type="button" onClick={() => void useSessionStore.getState().signOut()}>
              Sign out
            </button>
          </NonBuyerMessage>
        </main>
      )
    case 'error':
      return (
        <main>
          <h1>Beat for Us</h1>
          <div className="card" role="alert">
            <p>We couldn’t check your access. Connect to the internet and try again.</p>
            <button type="button" onClick={() => void useSessionStore.getState().retry()}>
              Try again
            </button>
          </div>
        </main>
      )
    case 'ready':
      return <>{children}</>
  }
}
