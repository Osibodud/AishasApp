import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { GUIDES, type Guide } from '../../content/guides'
import { MODULES } from '../../content/new-modules'
import { moduleProgress, moduleState, type ModuleState } from '../../lib/module-progress'

const OPEN_KEY = 'bb-new-guide'
// Slow, even glide: a gentle start and a soft landing so the cards never snap into place.
const DURATION = 1100
const EASE = 'cubic-bezier(0.45, 0.05, 0.2, 1)'
/** The opened guide card's height is remembered and given to every guide card. */
const SIZE_KEY = 'bb-np-card-h'
const LABEL: Record<ModuleState, string> = { done: 'Done', now: 'In progress', next: 'Up next' }

/** Which guide was left open, so coming back from a module shows its list again. */
function readOpen(): string | null {
  try {
    const id = sessionStorage.getItem(OPEN_KEY)
    return GUIDES.some((g) => g.id === id) ? id : null
  } catch {
    return null
  }
}
function writeOpen(id: string | null) {
  try {
    if (id) sessionStorage.setItem(OPEN_KEY, id)
    else sessionStorage.removeItem(OPEN_KEY)
  } catch {
    // Without storage the stack simply starts closed.
  }
}

function Tag({ state }: { state: ModuleState }) {
  return (
    <span className={`np-tag np-tag-${state}`}>
      {state === 'done' && '✓ '}
      {LABEL[state]}
    </span>
  )
}

function Bar({ value }: { value: number }) {
  return (
    <span className="np-bar" aria-hidden="true">
      <i style={{ width: `${Math.round(value * 100)}%` }} />
    </span>
  )
}

/** The guide's modules, in the refined list style: progress ring, name, subheading, tag, bar. */
function ModuleList() {
  return (
    <ul className="np-modules">
      {MODULES.map((m, i) => {
        const p = moduleProgress(String(i + 1))
        const state = moduleState(p)
        return (
          <li key={i} style={{ animationDelay: `${420 + i * 130}ms` }}>
            <Link to={`/new/${i + 1}`} replace className="np-module">
              <span className="np-ring" style={{ '--p': `${p * 100}` } as CSSProperties}>
                <span>{state === 'done' ? '✓' : i + 1}</span>
              </span>
              <span className="np-module-text">
                <span className="np-module-title">{m.title}</span>
                {m.subtitle && <span className="np-module-sub">{m.subtitle}</span>}
                <Tag state={state} />
                {p > 0 ? <Bar value={p} /> : <span className="np-soon">Not started</span>}
              </span>
              <span className="np-chev" aria-hidden="true">
                ›
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function guideProgress(g: Guide): number {
  if (!g.modules || MODULES.length === 0) return 0
  return MODULES.reduce((sum, _, i) => sum + moduleProgress(String(i + 1)), 0) / MODULES.length
}

/**
 * The New tab: the guides as a wallet-style stack of cards. Tapping one glides it to the top
 * and unfolds its modules; tapping it again (or "All guides") folds it back into the stack.
 */
export default function NewPage() {
  const [open, setOpen] = useState<string | null>(readOpen)
  const cards = useRef(new Map<string, HTMLElement>())
  const page = useRef<HTMLElement>(null)
  const before = useRef<Map<string, DOMRect> | null>(null)
  // Every guide card takes the height of the opened Makeup Placement card, remembered between visits.
  const [cardH, setCardH] = useState<number | null>(() => {
    try {
      const v = Number(localStorage.getItem(SIZE_KEY))
      return v > 0 ? v : null
    } catch {
      return null
    }
  })

  const toggle = (id: string) => {
    // FLIP: remember where every card is, change the layout, then glide each from old to new.
    before.current = new Map([...cards.current].map(([k, el]) => [k, el.getBoundingClientRect()]))
    for (const el of cards.current.values()) for (const a of el.getAnimations()) a.cancel()
    const next = open === id ? null : id
    writeOpen(next)
    flushSync(() => setOpen(next))
  }

  useLayoutEffect(() => {
    if (!open) return
    const h = Math.round(cards.current.get(open)?.offsetHeight ?? 0)
    if (h > 0 && h !== cardH) {
      setCardH(h)
      try {
        localStorage.setItem(SIZE_KEY, String(h))
      } catch {
        // Without storage the size is simply measured again next time.
      }
    }
  }, [open, cardH])

  useLayoutEffect(() => {
    const first = before.current
    before.current = null
    if (!first) return
    const scroller = page.current?.closest<HTMLElement>('.app-content')
    if (open && scroller) scroller.scrollTop = 0
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    for (const [id, el] of cards.current) {
      const a = first.get(id)
      if (!a) continue
      const b = el.getBoundingClientRect()
      const dx = a.left - b.left
      const dy = a.top - b.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
      // The card that is opening glides over the others rather than under them.
      // eslint-disable-next-line react-hooks/immutability
      el.style.zIndex = id === open ? '3' : ''
      const anim = el.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
        {
          duration: DURATION,
          easing: EASE,
        },
      )
      anim.onfinish = anim.oncancel = () => {
        el.style.zIndex = ''
      }
    }
  }, [open])

  const card = (g: Guide, mode: 'stack' | 'front' | 'open') => {
    const p = guideProgress(g)
    return (
      <button
        key={g.id}
        type="button"
        ref={(el) => {
          if (el) cards.current.set(g.id, el)
          else cards.current.delete(g.id)
        }}
        className={`np-guide np-${g.tone} np-${mode}`}
        aria-expanded={open === g.id}
        onClick={() => toggle(g.id)}
      >
        <span className="np-guide-row">
          <span className="np-guide-title">{g.title}</span>
          {g.modules ? (
            <span className="np-pill">{MODULES.length} modules</span>
          ) : (
            <span className="np-pill">Coming soon</span>
          )}
        </span>
        {g.subtitle && <span className="np-guide-sub">{g.subtitle}</span>}
        {mode !== 'stack' && (
          <>
            {g.modules && <Bar value={p} />}
            {mode === 'open' && <span className="np-fold">All Guides ⌃</span>}
          </>
        )}
      </button>
    )
  }

  const opened = GUIDES.find((g) => g.id === open)
  // The stack shows the main guide at the front (the last card drawn).
  const stack = [...GUIDES].reverse().filter((g) => g.id !== open)

  return (
    <main
      className="page modules-page np"
      aria-label="Guides"
      ref={page}
      style={cardH ? ({ '--np-card-h': `${cardH}px` } as CSSProperties) : undefined}
    >
      <p className="np-kick">Back to Base-ics</p>
      <h1 className="np-title">{opened ? 'Your Modules' : 'Your Guides'}</h1>
      {opened ? (
        <>
          {card(opened, 'open')}
          {opened.modules ? (
            <ModuleList />
          ) : (
            <p className="np-coming">Placeholder: this guide is on its way. Its modules will appear here once they are announced.</p>
          )}
          <h2 className="np-other">Other Guides</h2>
        </>
      ) : (
        <p className="np-lede">Tap a guide to open its modules.</p>
      )}
      <div className="np-stack">
        {stack.map((g, i) => card(g, i === stack.length - 1 && !opened ? 'front' : 'stack'))}
      </div>
    </main>
  )
}
