import {
  Fragment,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react'
import { Link, Navigate, useBlocker, useNavigate, useParams } from 'react-router'
import { ChevronLeftIcon, PlayIcon } from '../../components/icons'
import { UndertoneGrid } from '../../components/undertone-grid'
import { BaseQuiz } from '../../components/base-quiz'
import { Checklist } from '../../components/checklist'
import '../../components/link-btn.css'
import { CompareSlider } from '../../components/compare-slider'
import { PlacementZones, PrepZones } from '../../components/prep-zones'
import { SkinQuiz } from '../../components/skin-quiz'
import { UndertoneQuiz } from '../../components/undertone-quiz'
import { MODULES, type Block } from '../../content/new-modules'
import { type Group, parseInline, parseLines } from '../../lib/inline-format'
import { markFinished, recordProgress } from '../../lib/module-progress'
import { forgetScroll, saveScroll, savedScroll } from '../../lib/new-tab-memory'

/** Module text with **bold** / *italic* markers, as React elements (never as raw HTML). */
function Inline({ text }: { text: string }) {
  return parseInline(text).map((r, i) => {
    if (r.href)
      return (
        <a
          key={i}
          className="module-link-btn"
          href={r.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open this website in your browser"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 16l8-8M9 8h7v7" />
          </svg>
        </a>
      )
    let node: ReactNode = r.text
    if (r.italic) node = <em>{node}</em>
    if (r.bold) node = <strong>{node}</strong>
    return <Fragment key={i}>{node}</Fragment>
  })
}

/** One list, styled like the list blocks. */
function List({
  kind,
  items,
  start,
}: {
  kind: 'ul' | 'dash' | 'ol'
  items: string[]
  start?: number
}) {
  const Tag = kind === 'ol' ? 'ol' : 'ul'
  return (
    <Tag className={`module-list-${kind}`} start={kind === 'ol' && start !== 1 ? start : undefined}>
      {items.map((item, i) => (
        <li key={i}>
          <Inline text={item} />
        </li>
      ))}
    </Tag>
  )
}

/** Typed text: paragraphs keep their line breaks; "1. ", "- " and "• " lines become lists. */
function TextBody({ text, lead }: { text: string; lead?: ReactNode }) {
  const groups: Group[] = parseLines(text)
  const needsLead = lead && groups[0]?.kind !== 'p'
  return (
    <>
      {needsLead && <p>{lead}</p>}
      {groups.map((g, i) =>
        g.kind === 'p' ? (
          <p key={i}>
            {i === 0 && lead}
            {i === 0 && lead ? ' ' : null}
            {g.lines.map((line, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Inline text={line} />
              </Fragment>
            ))}
          </p>
        ) : (
          <List
            key={i}
            kind={g.kind}
            items={g.items}
            start={g.kind === 'ol' ? g.start : undefined}
          />
        ),
      )}
    </>
  )
}

/** One piece of a module page, as written in src/content/new-modules.ts. */
function ModuleBlock({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return <TextBody text={block.text} />
    case 'h2':
      return <h2 className="module-h2">{block.text}</h2>
    case 'infographic':
      return (
        <figure className="module-card module-figure">
          <div className="module-art">Infographic</div>
          <figcaption>
            <Inline text={block.caption} />
          </figcaption>
        </figure>
      )
    case 'video':
      return (
        <figure className="module-card module-figure">
          <div className="module-video">
            <span>
              <PlayIcon />
            </span>
          </div>
          <figcaption>
            <Inline text={block.caption} />
          </figcaption>
        </figure>
      )
    case 'tip':
      return (
        <aside className="module-tip">
          <TextBody text={block.text} lead={<strong>Tip.</strong>} />
        </aside>
      )
    case 'ul':
    case 'dash':
    case 'ol':
      return <List kind={block.type} items={block.items} />
    case 'checklist':
      return <Checklist items={block.items} />
    case 'undertones':
      return <UndertoneGrid items={block.items} />
    case 'undertone-quiz':
      return <UndertoneQuiz />
    case 'skin-quiz':
      return <SkinQuiz />
    case 'base-quiz':
      return <BaseQuiz />
    case 'prep-zones':
      return <PrepZones />
    case 'placement-zones':
      return <PlacementZones />
    case 'compare':
      return <CompareSlider id={block.id} />
  }
}

/**
 * The end-of-module button: a soft halo of light pulses out ("well done"), then it moves on.
 * Navigation waits a moment so the glow is seen; repeat taps are ignored.
 */
function FinishButton({
  to,
  onLeave,
  children,
}: {
  to: string
  onLeave: () => void
  children: ReactNode
}) {
  const navigate = useNavigate()
  const halo = useRef<HTMLSpanElement>(null)
  const going = useRef(false)
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Let new-tab and modified clicks behave normally.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    if (going.current) return
    going.current = true
    onLeave()
    const go = () => void navigate(to, { replace: true })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !halo.current) return go()
    halo.current.animate(
      [
        { opacity: 0, transform: 'scale(0.9)' },
        { opacity: 1, transform: 'scale(1.25, 1.9)', offset: 0.45 },
        { opacity: 0, transform: 'scale(1.5, 2.6)' },
      ],
      { duration: 1400, easing: 'ease-out' },
    )
    e.currentTarget.animate(
      [
        { filter: 'brightness(1)' },
        { filter: 'brightness(1.18)', offset: 0.35 },
        { filter: 'brightness(1)' },
      ],
      { duration: 1200, easing: 'ease-out' },
    )
    window.setTimeout(go, 650)
  }
  return (
    <Link to={to} replace draggable={false} className="module-next" onClick={onClick}>
      <span className="module-next-halo" ref={halo} aria-hidden="true" />
      <span className="module-next-label">{children}</span>
    </Link>
  )
}

/** One module page: guide text, infographic and video, with a scroll progress bar that stays on screen. */
export default function NewModule() {
  const { id } = useParams()
  const key = id ?? '1'
  const fill = useRef<HTMLSpanElement>(null)
  const page = useRef<HTMLElement>(null)

  // Block history POP (iOS edge swipe-back) so you can't swipe out of a module; tab taps (PUSH)
  // and the Modules / Next links (REPLACE) still go through.
  const blocker = useBlocker(({ historyAction }) => historyAction === 'POP')
  useEffect(() => {
    if (blocker.state === 'blocked') blocker.reset()
  }, [blocker])

  // iOS starts its swipe-back preview before any navigation happens, so the blocker alone still
  // shows the previous page sliding in. Cancelling touches that begin at the left edge stops the
  // gesture from starting at all (needs a non-passive listener).
  useEffect(() => {
    const EDGE = 28
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]
      if (t && t.clientX < EDGE) e.preventDefault()
    }
    document.addEventListener('touchstart', onTouchStart, { passive: false })
    return () => document.removeEventListener('touchstart', onTouchStart)
  }, [])

  // Come back to exactly where you were; the list stays "behind" the module (replace, no swipe-back).
  useLayoutEffect(() => {
    const scroller = page.current?.closest('.app-content')
    if (scroller) scroller.scrollTop = savedScroll(key)
  }, [key])

  useEffect(() => {
    const scroller = page.current?.closest('.app-content')
    if (!scroller) return
    const update = () => {
      const max = scroller.scrollHeight - scroller.clientHeight
      const p = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0
      fill.current?.style.setProperty('transform', `scaleX(${p})`)
      // Remember how far through the module the reader has got (for the New tab's progress).
      if (max > 0) recordProgress(key, p)
    }
    // The nav dock hides while the page is moving and slides back ~0.65s after it stops.
    const shell = scroller.closest<HTMLElement>('.app-shell')
    let lastTop = scroller.scrollTop
    let showTimer: ReturnType<typeof setTimeout> | undefined
    const showNav = () => shell?.removeAttribute('data-nav-hidden')
    const onScroll = () => {
      update()
      saveScroll(key, scroller.scrollTop)
      const top = scroller.scrollTop
      // Hide only after a real move (4px from where it last settled), so tiny nudges don't flicker it.
      const moved = Math.abs(top - lastTop) > 4
      if (moved) lastTop = top
      // Scrolls the page makes itself (an undertone card opening) don't hide the nav.
      if (Number(shell?.dataset.navHold ?? 0) > Date.now()) return
      clearTimeout(showTimer)
      if (top <= 0) return showNav()
      if (moved) shell?.setAttribute('data-nav-hidden', '')
      showTimer = setTimeout(showNav, 650)
    }
    update()
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      clearTimeout(showTimer)
      showNav()
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', update)
    }
  }, [key])

  const num = Number(id)
  const mod = MODULES[num - 1]
  const next = MODULES[num]
  if (!mod) return <Navigate to="/new" replace />

  return (
    <main className="page module-page" aria-label={`Module ${num}`} ref={page}>
      <div className="module-aurora" aria-hidden="true" />
      <div className="module-progress" role="presentation">
        <span ref={fill} />
      </div>
      <Link to="/new" replace className="module-back" onClick={() => forgetScroll(key)}>
        <ChevronLeftIcon /> Modules
      </Link>
      <p className="module-kicker">Module {num}</p>
      <h1 className="module-h1">{mod.title}</h1>
      <p className="module-lede">{mod.subtitle}</p>
      {mod.blocks.map((b, i) => (
        <ModuleBlock key={i} block={b} />
      ))}
      {next ? (
        <FinishButton
          key={`/new/${num + 1}`}
          to={`/new/${num + 1}`}
          onLeave={() => {
            forgetScroll(key)
            markFinished(key)
          }}
        >
          Next: {next.title} ›
        </FinishButton>
      ) : (
        <FinishButton
          key="/new"
          to="/new"
          onLeave={() => {
            forgetScroll(key)
            markFinished(key)
          }}
        >
          Back to modules ›
        </FinishButton>
      )}
      {num >= 2 && (
        <Link
          to={`/new/${num - 1}`}
          replace
          draggable={false}
          className="module-prev"
          onClick={() => forgetScroll(key)}
        >
          ‹ Previous: {MODULES[num - 2]?.title}
        </Link>
      )}
    </main>
  )
}
