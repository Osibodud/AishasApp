import type { ReactNode } from 'react'
import { APP_NAME } from '../../lib/brand'

const checkoutUrl: unknown = import.meta.env.VITE_CHECKOUT_URL

export function NonBuyerMessage({ children }: { children?: ReactNode }) {
  return (
    <div className="card auth-card" role="alert">
      <h2>We couldn’t find a purchase for this email</h2>
      <p>
        {APP_NAME} is available to buyers of the guide. If you bought it with a different email,
        try that one instead.
      </p>
      {typeof checkoutUrl === 'string' && checkoutUrl !== '' && (
        <p>
          <a href={checkoutUrl} rel="noopener noreferrer">
            Get the guide
          </a>
        </p>
      )}
      {children}
    </div>
  )
}
