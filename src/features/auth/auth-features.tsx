/** Four frosted icon tiles under the sign-in card: what the guide offers. Decorative icons. */

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

function BrushIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
      <path d="M14.5 4.5l5 5-7.8 7.8a2.4 2.4 0 0 1-3.4 0l-1.6-1.6a2.4 2.4 0 0 1 0-3.4z" />
      <path d="M7.1 16.9L4 20" />
    </svg>
  )
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
      <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
      <path d="M12 20s-7.5-4.6-7.5-10.1A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3C19.5 15.4 12 20 12 20z" />
    </svg>
  )
}

function SmileIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...stroke}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14a4.2 4.2 0 0 0 7 0" />
      <path d="M9.2 9.8h.01M14.8 9.8h.01" strokeWidth="2.4" />
    </svg>
  )
}

const FEATURES = [
  { icon: <BrushIcon />, lines: ['Step-by-step', 'tutorials'] },
  { icon: <SparkleIcon />, lines: ['Real product', 'recommendations'] },
  { icon: <HeartIcon />, lines: ['Makeup for', 'everyday life'] },
  { icon: <SmileIcon />, lines: ['Simple.', 'Confidence.'] },
]

export function AuthFeatures() {
  return (
    <ul className="auth-features">
      {FEATURES.map((f) => (
        <li key={f.lines[0]}>
          <span className="auth-feature-icon">{f.icon}</span>
          <span>
            {f.lines[0]}
            <br />
            {f.lines[1]}
          </span>
        </li>
      ))}
    </ul>
  )
}
