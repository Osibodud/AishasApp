import { useState, type FormEvent } from 'react'
import { isPlausibleEmail, normaliseEmail } from '../../lib/email'
import { isValidOtp, OTP_LENGTH, sanitiseOtp } from '../../lib/otp'
import type { SendResult, VerifyResult } from './auth-api'
import { NonBuyerMessage } from './non-buyer-message'

interface LoginFormProps {
  onSendCode: (email: string) => Promise<SendResult>
  onVerify: (email: string, code: string) => Promise<VerifyResult>
}

type Step = 'email' | 'code' | 'not-a-buyer'

export function LoginForm({ onSendCode, onVerify }: LoginFormProps) {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const normalised = normaliseEmail(email)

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
    if (!result.ok) setError('That code didn’t work. Check it, or go back to get a new one.')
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
      <form className="card" onSubmit={(e) => void verify(e)}>
        <h2>Enter your code</h2>
        <p className="muted">
          We emailed a {OTP_LENGTH}-digit code to {normalised}.
        </p>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          aria-label={`${OTP_LENGTH}-digit code`}
          aria-describedby={error ? 'login-error' : undefined}
          value={code}
          onChange={(e) => setCode(sanitiseOtp(e.target.value))}
        />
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
    <form className="card" onSubmit={(e) => void send(e)}>
      <h2>Sign in</h2>
      <p className="muted">Enter the email you bought with. We’ll send you a code.</p>
      <input
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        aria-label="Email"
        aria-describedby={error ? 'login-error' : undefined}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      {error && (
        <p id="login-error" role="alert" className="error">
          {error}
        </p>
      )}
      <button type="submit" disabled={isBusy || !isPlausibleEmail(normalised)}>
        {isBusy ? 'Sending…' : 'Send code'}
      </button>
    </form>
  )
}
