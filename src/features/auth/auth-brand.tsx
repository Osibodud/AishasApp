import { APP_NAME } from '../../lib/brand'

/** Wordmark block for the sign-in screens (design C, bold and modern). */
export function AuthBrand() {
  return (
    <header className="auth-brand">
      <p className="auth-pill">By Aisha</p>
      <h1>{APP_NAME}</h1>
      <p className="auth-tagline">Your {APP_NAME} makeup guide</p>
    </header>
  )
}
