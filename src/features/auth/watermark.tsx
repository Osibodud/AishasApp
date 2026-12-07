/** Faint buyer-email footer. A deterrent only: a logged-in buyer can still screenshot (§9). */
export function Watermark({ email }: { email: string | null }) {
  if (!email) return null
  return (
    <div className="watermark" aria-hidden="true">
      {email}
    </div>
  )
}
