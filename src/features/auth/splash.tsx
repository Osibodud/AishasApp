import { AuthBrand } from './auth-brand'

export function Splash() {
  return (
    <main className="auth-screen" aria-busy="true">
      <AuthBrand />
      <p className="auth-footer auth-loading" role="status">
        Loading…
      </p>
    </main>
  )
}
