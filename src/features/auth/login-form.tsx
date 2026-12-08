import { useEffect, useState, type FormEvent } from 'react'
import { isPlausibleEmail, normaliseEmail } from '../../lib/email'
import { isValidOtp, OTP_LENGTH, sanitiseOtp } from '../../lib/otp'
import type { SendResult, VerifyResult } from './auth-api'
import { NonBuyerMessage } from './non-buyer-message'

interface LoginFormProps {
  onSendCode: (email: string) => Promise<SendResult>
  onVerify: (email: string, code: string) => Promise<VerifyResult>
}

type Step = 'email' | 'code' | 'not-a-buyer'

const checkoutUrl: unknown = import.meta.env.VITE_CHECKOUT_URL

export function LoginForm({ onSendCode, onVerify }: LoginFormProps) {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [wave, setWave] = useState(false)
  const [shake, setShake] = useState(false)
  const normalised = normaliseEmail(email)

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
    setStep('email')
    setCode('')
    setError(null)
  }

  async function send(e: FormEvent) {
    e.preventDefault()
    if (isBusy || !isPlausibleEmail(normalised)) return
    setIsBusy(true)
    setError(null)
    const result = await onSendCode(normalised)
    setIsBusy(false)
    if (result.ok) setStep('code')
    else if (result.reason === 'not-a-buyer') setStep('not-a-buyer')
    else setError('We couldn’t send a code. Please wait a minute and try again.')
  }

  async function verify(e: FormEvent) {
    e.preventDefault()
    if (isBusy || !isValidOtp(code)) return
    setIsBusy(true)
    setError(null)
    const result = await onVerify(normalised, code)
    setIsBusy(false)
    if (!result.ok) {
      setError('That code didn’t work. Check it, or go back to get a new one.')
      setShake(true)
    }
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
      <input
        id="login-email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        placeholder="you@example.com"
        aria-describedby={error ? 'login-hint login-error' : 'login-hint'}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {error && (
        <p id="login-error" role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={isBusy || !isPlausibleEmail(normalised)}>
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
