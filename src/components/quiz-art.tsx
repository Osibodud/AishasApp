import type { ReactNode } from 'react'

/** Small round pictures for the answer pills of the skin type and base & cheek quizzes. */
export type QuizArt =
  | 'skin-dry'
  | 'skin-oily'
  | 'skin-combo'
  | 'skin-normal'
  | 'react-yes'
  | 'react-no'
  | 'acne-yes'
  | 'acne-no'
  | 'corrector-none'
  | 'compact'
  | 'compact-pink'
  | 'blush-cream'
  | 'blush-duo'

/** Skin-tone disc every skin picture sits on (taken from Aisha's model photo). */
function Skin({ id, dull = false }: { id: string; dull?: boolean }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={dull ? '#a47a64' : '#b57a5a'} />
          <stop offset="1" stopColor={dull ? '#7b5844' : '#7a4a35'} />
        </linearGradient>
      </defs>
      <rect width="44" height="44" fill={`url(#${id}-s)`} />
    </>
  )
}

function Shine({ cx, cy, rx, ry, o = 0.6, rot = -25 }: { cx: number; cy: number; rx: number; ry: number; o?: number; rot?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} fill="#fff" opacity={o} filter="url(#blur)" />
}

const FLAKES = (
  <g fill="none" stroke="#f3dcc9" strokeWidth="0.9" strokeLinecap="round" opacity="0.65">
    <path d="M6 12l7 4 3-5M13 16l1 8-6 3M14 24l9 2 4-7M23 26l-2 9M27 19l8 3 2-7M35 22l-3 9-8 1M16 11l6-5M27 19l-3-9" />
  </g>
)

function Bump({ x, y, red = false }: { x: number; y: number; red?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r="3.6" fill={red ? '#c0524a' : '#8a553f'} opacity="0.9" />
      <circle cx={x - 1} cy={y - 1.2} r="1.2" fill="#fff" opacity="0.45" />
    </g>
  )
}

function Art({ art }: { art: QuizArt }): ReactNode {
  const id = `qa-${art}`
  switch (art) {
    case 'skin-dry':
      return (
        <>
          <Skin id={id} dull />
          {FLAKES}
        </>
      )
    case 'skin-oily':
      return (
        <>
          <Skin id={id} />
          <Shine cx={17} cy={14} rx={9} ry={5} o={0.7} />
          <Shine cx={30} cy={26} rx={7} ry={4} o={0.55} />
          <Shine cx={14} cy={31} rx={4} ry={2.4} o={0.45} />
        </>
      )
    case 'skin-combo':
      return (
        <>
          <Skin id={id} />
          <path d="M0 26l22 18H0z" fill="#8a6450" opacity="0.5" />
          <g fill="none" stroke="#f3dcc9" strokeWidth="0.9" strokeLinecap="round" opacity="0.6">
            <path d="M3 30l5 3 2-4M8 33l1 6M12 36l4 1" />
          </g>
          <Shine cx={26} cy={13} rx={10} ry={5} o={0.7} />
        </>
      )
    case 'skin-normal':
      return (
        <>
          <Skin id={id} />
          <Shine cx={22} cy={18} rx={13} ry={9} o={0.22} rot={0} />
          <path d="M31 9l1.2 3 3 1.2-3 1.2L31 17.4l-1.2-3-3-1.2 3-1.2z" fill="#fff" opacity="0.85" />
        </>
      )
    case 'react-yes':
      return (
        <>
          <Skin id={id} />
          <defs>
            <radialGradient id={`${id}-r`}>
              <stop offset="0" stopColor="#e0463e" stopOpacity="0.85" />
              <stop offset="1" stopColor="#e0463e" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="14" cy="17" r="11" fill={`url(#${id}-r)`} />
          <circle cx="31" cy="27" r="12" fill={`url(#${id}-r)`} />
          <circle cx="29" cy="10" r="7" fill={`url(#${id}-r)`} />
        </>
      )
    case 'react-no':
      return (
        <>
          <Skin id={id} />
          <path d="M22 9l10 3.6v8.4c0 6.2-4 10.8-10 13-6-2.2-10-6.8-10-13v-8.4z" fill="#fff" opacity="0.92" />
          <path d="M17.4 21.6l3.4 3.6 6.4-7.4" fill="none" stroke="#c4616c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )
    case 'acne-yes':
      return (
        <>
          <Skin id={id} />
          <Bump x={13} y={14} red />
          <Bump x={29} y={12} />
          <Bump x={22} y={25} red />
          <Bump x={11} y={31} />
          <Bump x={32} y={30} red />
        </>
      )
    case 'acne-no':
      return (
        <>
          <Skin id={id} />
          <Shine cx={22} cy={20} rx={13} ry={9} o={0.2} rot={0} />
          <path d="M14 13l1.1 2.8 2.8 1.1-2.8 1.1L14 20.8l-1.1-2.8-2.8-1.1 2.8-1.1z" fill="#fff" opacity="0.9" />
          <path d="M30 24l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z" fill="#fff" opacity="0.75" />
        </>
      )
    case 'corrector-none':
      return (
        <>
          <rect width="44" height="44" fill="#f6e9e4" />
          <circle cx="22" cy="22" r="11" fill="#fff" />
          <path d="M16.6 22.4l4 4.2 7-8.2" fill="none" stroke="#c4616c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )
    case 'compact':
    case 'compact-pink': {
      const pink = art === 'compact-pink'
      return (
        <>
          <rect width="44" height="44" fill="#f6e9e4" />
          <circle cx="22" cy="22" r="15" fill="#e9d3c0" stroke="#c9a98f" strokeWidth="1.4" />
          <circle cx="22" cy="22" r="11" fill="#f1dcc9" />
          {pink && <path d="M22 11a11 11 0 0 1 0 22z" fill="#f0a9ba" />}
          <ellipse cx="17" cy="16.5" rx="4.2" ry="2.2" transform="rotate(-35 17 16.5)" fill="#fff" opacity="0.55" />
          {pink && <circle cx="33" cy="33" r="5.4" fill="#fff" stroke="#f0a9ba" strokeWidth="1.6" />}
        </>
      )
    }
    case 'blush-cream':
      return (
        <>
          <rect width="44" height="44" fill="#f6e9e4" />
          <path d="M7 28c6-12 17-17 31-14-4 9-14 17-31 14z" fill="#ee8fa0" />
          <path d="M11 25c6-7 14-10 24-9" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
        </>
      )
    case 'blush-duo':
      return (
        <>
          <rect width="44" height="44" fill="#f6e9e4" />
          <path d="M5 32c6-13 18-19 33-15-4 10-15 19-33 15z" fill="#f2a9b6" />
          <path d="M12 29c5-8 12-12 22-12-3 7-11 14-22 12z" fill="#d95f7c" opacity="0.92" />
          <circle cx="30" cy="31" r="1.4" fill="#fff" opacity="0.8" />
        </>
      )
  }
}

export function QuizArtSvg({ art }: { art: QuizArt }) {
  return (
    <svg viewBox="0 0 44 44" width="100%" height="100%" aria-hidden="true">
      <defs>
        <filter id="blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      <Art art={art} />
    </svg>
  )
}
