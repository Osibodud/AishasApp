/** Line icons (24 px grid, currentColor). Decorative: pair each with a visible or aria label. */
interface IconProps {
  isFilled?: boolean
}

const base = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function BookmarkIcon({ isFilled }: IconProps) {
  return (
    <svg {...base} fill={isFilled ? 'currentColor' : 'none'}>
      <path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" />
    </svg>
  )
}

export function StudioIcon() {
  return (
    <svg {...base}>
      <circle cx="7" cy="5.5" r="2.5" />
      <circle cx="17" cy="5.5" r="2.5" />
      <path d="M8.6 7.5 18.5 20.5M15.4 7.5 5.5 20.5" />
    </svg>
  )
}

export function PersonIcon({ isFilled }: IconProps) {
  return (
    <svg {...base} fill={isFilled ? 'currentColor' : 'none'}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6z" />
    </svg>
  )
}

export function FaceCircleIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="11" rx="4" ry="5" />
      <path d="M6.5 19c1.4-2 3.3-3 5.5-3s4.1 1 5.5 3" />
    </svg>
  )
}

export function DropIcon() {
  return (
    <svg {...base}>
      <path d="M12 3.5c3 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.5-6 5.5-10z" />
    </svg>
  )
}

export function SpongeIcon() {
  return (
    <svg {...base}>
      <path d="M8 4.5c3.5-1.5 8 1 9.5 5s.5 8.5-3 10S6 19 4.5 15 4.5 6 8 4.5z" />
      <path d="M9 9.5h.01M13 8.5h.01M11 12.5h.01M15 12h.01M10 15.5h.01" />
    </svg>
  )
}

export function CompactIcon() {
  return (
    <svg {...base}>
      <ellipse cx="12" cy="9" rx="8" ry="3.5" />
      <path d="M4 9v4c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5V9" />
      <path d="M7 18.5c1.5.7 3.1 1 5 1s3.5-.3 5-1" />
    </svg>
  )
}

export function ChevronLeftIcon() {
  return (
    <svg {...base} strokeWidth={2}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export function ChevronDownIcon() {
  return (
    <svg {...base} width={16} height={16} strokeWidth={2}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

export function CheckIcon() {
  return (
    <svg {...base} strokeWidth={2.2}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

export function PlayIcon() {
  return (
    <svg {...base} stroke="none" fill="currentColor">
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  )
}

export function ShareIcon() {
  return (
    <svg {...base}>
      <path d="M12 3.5v11M8 7.5l4-4 4 4" />
      <path d="M5.5 11.5v7a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-7" />
    </svg>
  )
}

export function ToolsIcon() {
  return (
    <svg {...base}>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </svg>
  )
}
