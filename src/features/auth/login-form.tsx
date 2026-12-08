import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { isPlausibleEmail, normaliseEmail } from '../../lib/email'
import { isValidOtp, OTP_LENGTH, sanitiseOtp } from '../../lib/otp'
import { clearPendingLogin, loadPendingLogin, savePendingLogin } from '../../lib/pending-login'
import type { SendResult, VerifyResult } from './auth-api'
import { NonBuyerMessage } from './non-buyer-message'

interface LoginFormProps {
  onSendCode: (email: string) => Promise<SendResult>
  onVerify: (email: string, code: string) => Promise<VerifyResult>
}

type Step = 'email' | 'code' | 'not-a-buyer'

// An email counts as "finished" once it ends like a real address and typing has paused.
const DOMAIN_ENDING =
  /@[^\s@]+\.(com|co\.uk|org\.uk|uk|net|org|io|me|co|us|ca|edu|gov|info|app|dev|de|fr|nl|ie|au|biz|xyz)$/i
const FINISHED_PAUSE_MS = 700

const checkoutUrl: unknown = import.meta.env.VITE_CHECKOUT_URL

export function LoginForm({ onSendCode, onVerify }: LoginFormProps) {
  // If a code was sent a moment ago, come back to the code step, not the start.
  const [pending] = useState(loadPendingLogin)
  const [step, setStep] = useState<Step>(pending ? 'code' : 'email')
  // The typed email lives in EmailField; the form only hears about it when it becomes
  // valid or invalid (to enable the button), and reads the box directly on submit.
  const [email, setEmail] = useState(pending ?? '')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [wave, setWave] = useState(false)
  const [shake, setShake] = useState(false)
  const normalised = normaliseEmail(email)
  const emailRef = useRef<HTMLInputElement>(null)
  const [emailOk, setEmailOk] = useState(isPlausibleEmail(normalised))

  // A short ripple over the digits the moment the last one goes in.
  useEffect(() => {
    if (!wave) return
    const timer = window.setTimeout(() => setWave(false), 1000)
    return () => window.clearTimeout(timer)
  }, [wave])

  // A small sideways nudge when the code is wrong.
  useEffect(() => {
    if (!shake) return
    const timer = window.setTimeout(() => setShake(false), 500)
    return () => window.clearTimeout(timer)
  }, [shake])

  function onCodeChange(raw: string) {
    const next = sanitiseOtp(raw)
    setCode(next)
    setShake(false)
    setWave(isValidOtp(next))
  }

  function reset() {
    clearPendingLogin()
    setStep('email')
    setCode('')
    setError(null)
  }

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const typed = emailRef.current?.value ?? email
    const normalised = normaliseEmail(typed)
    setEmail(typed)
    if (isBusy || !isPlausibleEmail(normalised)) return
    setIsBusy(true)
    setError(null)
    const result = await onSendCode(normalised)
    setIsBusy(false)
    if (result.ok) {
      savePendingLogin(normalised)
      setStep('code')
    } else if (result.reason === 'not-a-buyer') setStep('not-a-buyer')
    else setError('We couldn’t send a code. Please wait a minute and try again.')
  }

  async function verify(e: FormEvent) {
    e.preventDefault()
    if (isBusy || !isValidOtp(code)) return
    setIsBusy(true)
    setError(null)
    const result = await onVerify(normalised, code)
    if (result.ok) {
      // Stay on "Checking…" until the app takes over; this screen unmounts then.
      clearPendingLogin()
      return
    }
    setIsBusy(false)
    setError('That code didn’t work. Check it, or go back to get a new one.')
    setShake(true)
  }

  if (step === 'not-a-buyer') {
    return (
      <NonBuyerMessage>
        <button type="button" onClick={reset}>
          Try a different email
        </button>
      </NonBuyerMessage>
    )
  }

  if (step === 'code') {
    return (
      <form className="auth-form auth-card" onSubmit={(e) => void verify(e)}>
        <h2>Enter your code</h2>
        <p className="auth-sub">
          We emailed a {OTP_LENGTH}-digit code to {normalised}.
        </p>
        <div className={`code-field${wave ? ' code-ok' : ''}${shake ? ' code-bad' : ''}`}>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={OTP_LENGTH}
            aria-label={`${OTP_LENGTH}-digit code`}
            aria-describedby={error ? 'login-error' : undefined}
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
          />
          {wave && (
            <span className="code-wave" aria-hidden="true">
              {[...code].map((digit, i) => (
                <span key={i} style={{ animationDelay: `${i * 55}ms` }}>
                  {digit}
                </span>
              ))}
            </span>
          )}
        </div>
        {error && (
          <p id="login-error" role="alert" className="error">
            {error}
          </p>
        )}
        <div className="row">
          <button type="submit" disabled={isBusy || !isValidOtp(code)}>
            {isBusy ? 'Checking…' : 'Sign in'}
          </button>
          <button type="button" onClick={reset}>
            Use a different email
          </button>
        </div>
      </form>
    )
  }

  return (
    <form className="auth-form auth-card" onSubmit={(e) => void send(e)}>
      <h2>Welcome Back</h2>
      <p className="auth-sub">Log in to your guide</p>
      <label htmlFor="login-email">Buyer Email</label>
      <EmailField inputRef={emailRef} initial={email} onValidChange={setEmailOk} />
      {error && (
        <p id="login-error" role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={isBusy || !emailOk}>
        {isBusy ? 'Sending…' : 'Send me my code'}
      </button>
      <p id="login-hint" className="auth-hint">
        Use the email used at checkout for your {OTP_LENGTH}‑digit code.
      </p>
      <p className="auth-help">
        Don’t have access yet?{' '}
        {typeof checkoutUrl === 'string' && checkoutUrl !== '' ? (
          <a
            className="auth-link-strong"
            href={checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get the guide
          </a>
        ) : (
          <strong className="auth-link-strong">Get the guide</strong>
        )}
      </p>
    </form>
  )
}

interface EmailFieldProps {
  inputRef: RefObject<HTMLInputElement | null>
  initial: string
  onValidChange: (isValid: boolean) => void
}

/**
 * The email box on its own, kept as close as possible to a plain browser input: it
 * never writes the value back and typing only re-renders this tiny component. In
 * testing on iPhone, a box like this keeps iOS Text Replacement working, while the
 * same box re-rendered with the whole form on every key did not.
 */
function EmailField({ inputRef, initial, onValidChange }: EmailFieldProps) {
  const [initialValue] = useState(initial)
  const lastValid = useRef(isPlausibleEmail(normaliseEmail(initial)))
  // The pink ripple plays once when you leave the box with a valid email, like the
  // code field does when the last digit goes in. The overlay only exists for that
  // moment, never while typing, so the box stays a plain input for iOS.
  const [wave, setWave] = useState<string | null>(null)
  const lastWaved = useRef('')
  const pauseTimer = useRef<number | undefined>(undefined)
  function playWave(raw: string) {
    const value = raw.trim()
    if (value.length > 32 || value === lastWaved.current) return
    if (!isPlausibleEmail(normaliseEmail(value))) return
    lastWaved.current = value
    setWave(value)
  }
  useEffect(() => () => window.clearTimeout(pauseTimer.current), [])
  useEffect(() => {
    if (wave === null) return
    // Long enough for the last letter to finish, so the pink border stays on throughout.
    const timer = window.setTimeout(() => setWave(null), 450 + wave.length * 30 + 350)
    return () => window.clearTimeout(timer)
  }, [wave])
  return (
    <div className={`email-field${wave !== null ? ' email-ok' : ''}`}>
      <input
        ref={inputRef}
        id="login-email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        placeholder="you@example.com"
        defaultValue={initialValue}
        onChange={(e) => {
          setWave((w) => (w === null ? w : null))
          // Typed an address ending in a common domain ending (.com, .co.uk …) and
          // paused for a moment: that's "finished", so ripple before the button is pressed.
          window.clearTimeout(pauseTimer.current)
          const typed = e.target.value
          if (DOMAIN_ENDING.test(typed.trim())) {
            pauseTimer.current = window.setTimeout(() => playWave(typed), FINISHED_PAUSE_MS)
          }
          const valid = isPlausibleEmail(normaliseEmail(e.target.value))
          if (valid !== lastValid.current) {
            lastValid.current = valid
            onValidChange(valid)
          }
        }}
        onBlur={(e) => {
          window.clearTimeout(pauseTimer.current)
          playWave(e.target.value)
        }}
      />
      {wave !== null && (
        <span className="email-wave" aria-hidden="true">
          {[...wave].map((ch, k) => (
            <span key={k} style={{ animationDelay: `${k * 30}ms` }}>
              {ch}
            </span>
          ))}
        </span>
      )}
    </div>
  )
}
