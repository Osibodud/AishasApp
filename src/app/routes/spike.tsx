// TEMPORARY Phase 3 spike (§8): does the inline-OTP session survive force-quit and next-day reopen
// in the installed iPhone PWA? Deleted once the real auth gate replaces it.
import type { Session } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { getSupabase } from '../../lib/supabase'

export default function Spike() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    const supabase = getSupabase()
    void supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  async function sendCode() {
    setStatus('Sending…')
    const { error } = await getSupabase().auth.signInWithOtp({ email: email.trim().toLowerCase() })
    setStatus(error ? `Error: ${error.message}` : 'Code sent. Check your email.')
    if (!error) setSent(true)
  }

  async function verify() {
    setStatus('Verifying…')
    const { error } = await getSupabase().auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code.trim(),
      type: 'email',
    })
    setStatus(error ? `Error: ${error.message}` : '')
  }

  if (session === undefined)
    return (
      <main>
        <p>Checking session…</p>
      </main>
    )

  if (session) {
    return (
      <main>
        <h1>Spike: signed in</h1>
        <p>User: {session.user.email}</p>
        <p>Signed in at: {session.user.last_sign_in_at}</p>
        <p>
          Access token expires:{' '}
          {session.expires_at ? new Date(session.expires_at * 1000).toLocaleString() : 'unknown'}
        </p>
        <p>Checked now: {new Date().toLocaleString()}</p>
        <button type="button" onClick={() => void getSupabase().auth.signOut()}>
          Sign out
        </button>
      </main>
    )
  }

  return (
    <main>
      <h1>Spike: sign in</h1>
      <input
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="Email"
        aria-label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="button" disabled={!email.includes('@')} onClick={() => void sendCode()}>
        Send code
      </button>
      {sent && (
        <>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            placeholder="Code from email"
            aria-label="Code from email"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button type="button" disabled={code.trim().length < 6} onClick={() => void verify()}>
            Verify
          </button>
        </>
      )}
      <p role="status">{status}</p>
    </main>
  )
}
