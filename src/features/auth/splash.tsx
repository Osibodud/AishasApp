import { AuthBackground } from './auth-background'
import { AuthBrand } from './auth-brand'

export function Splash() {
  return (
    <main className="auth-screen" aria-busy="true">
      <AuthBackground />
      <AuthBrand />
      <p className="auth-footer" role="status">
        Loading…
      </p>
    </main>
  )
}
