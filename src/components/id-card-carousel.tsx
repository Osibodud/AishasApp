/* eslint-disable react-hooks/refs -- pointer handlers only touch the ref in events */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import './id-card-carousel.css'

const SLIDES = ['main', 'sand', 'sage'] as const

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v))
}

/** Blurred stand-in fields for the "coming soon" cards. */
function Ghost() {
  return (
    <div className="idc-ghost" aria-hidden="true">
      <div className="id-top">
        <span className="id-brand">Beauty Guide</span>
        <span className="id-chip" />
      </div>
      <p className="id-member">Face Card</p>
      <dl className="id-traits">
        {['Focus', 'Skin', 'Shades', 'Notes', 'Kit', 'Match'].map((t) => (
          <div key={t}>
            <dt>{t}</dt>
            <dd>Coming soon</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/**
 * Swipeable rose-gold chrome Face Cards. Slide 1 is the real card (`front`); the other two are
 * blurred "coming soon" cards for guides still to come. A tilt of a few degrees, parallax layers and a
 * moving light reflection respond to the swipe, a mouse, and a gentle idle sway. `notes` sits under
 * the dots and fades to "Coming soon" when you swipe off the first card.
 */
export function IdCardCarousel({ front, notes }: { front: ReactNode; notes: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const slides = useRef<(HTMLDivElement | null)[]>([])
  const pointer = useRef<{ i: number; x: number; y: number } | null>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const el = track.current
    if (!el) return
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const cur = SLIDES.map(() => ({ x: 0, y: 0 }))
    let raf = 0
    let last = -1
    const frame = (now: number) => {
      const w = el.clientWidth || 1
      const p = el.scrollLeft / w
      const idx = clamp(Math.round(p), 0, SLIDES.length - 1)
      if (idx !== last) {
        last = idx
        setActive(idx)
      }
      SLIDES.forEach((_, i) => {
        const node = slides.current[i]
        if (!node) return
        const d = clamp(i - p, -1.5, 1.5)
        const hover = pointer.current?.i === i ? pointer.current : null
        // Target tilt: pointer if held, otherwise a slow idle sway on the card in view.
        const near = Math.abs(d) < 0.5
        const tx = hover ? hover.x : near && !still ? Math.sin(now / 1500) * 0.5 : 0
        const ty = hover ? hover.y : near && !still ? Math.cos(now / 1900) * 0.35 : 0
        const c = cur[i]!
        c.x += (tx - c.x) * 0.12
        c.y += (ty - c.y) * 0.12
        const s = node.style
        s.setProperty('--d', d.toFixed(3))
        s.setProperty('--px', c.x.toFixed(3))
        s.setProperty('--py', c.y.toFixed(3))
        s.setProperty('--ox', (c.x - d * 0.9).toFixed(3))
        s.setProperty('--oy', c.y.toFixed(3))
        s.setProperty('--mx', clamp(50 + c.x * 38 - d * 70, -20, 120).toFixed(1))
        s.setProperty('--my', clamp(50 + c.y * 38, 0, 100).toFixed(1))
        s.setProperty('--fade', (1 - Math.min(1, Math.abs(d)) * 0.35).toFixed(3))
      })
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  const go = (i: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }

  const move = (i: number, e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    pointer.current = {
      i,
      x: clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1),
      y: clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1),
    }
  }
  const end = () => {
    pointer.current = null
  }

  const handlers = (i: number) => ({
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => move(i, e),
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => move(i, e),
    onPointerLeave: end,
    onPointerUp: end,
    onPointerCancel: end,
  })

  const fx = (
    <>
      <span className="idc-glint" aria-hidden="true" />
      <span className="idc-glare" aria-hidden="true" />
    </>
  )

  return (
    <div className="idc">
      <div className="idc-track" ref={track} role="group" aria-roledescription="carousel" aria-label="ID cards">
        <div className="idc-slide" ref={(n) => { slides.current[0] = n }} {...handlers(0)}>
          <section className="id-card idc-card idc-rose" aria-label="Face Card">
            {fx}
            {front}
          </section>
        </div>
        <div className="idc-slide" ref={(n) => { slides.current[1] = n }} {...handlers(1)}>
          <section className="id-card idc-card idc-sand" aria-label="Coming soon">
            {fx}
            <Ghost />
            <span className="idc-soon">Coming soon</span>
          </section>
        </div>
        <div className="idc-slide" ref={(n) => { slides.current[2] = n }} {...handlers(2)}>
          <section className="id-card idc-card idc-sage" aria-label="Coming soon">
            {fx}
            <Ghost />
            <span className="idc-soon">Coming soon</span>
          </section>
        </div>
      </div>

      <div className="idc-dots" role="tablist" aria-label="Choose a card">
        {SLIDES.map((s, i) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-label={i === 0 ? 'Back to Base-ics card' : `Coming soon card ${i}`}
            className={active === i ? 'is-on' : undefined}
            onClick={() => go(i)}
          />
        ))}
      </div>

      <div className="idc-under">
        <div className="idc-under-main" aria-hidden={active !== 0} inert={active !== 0}>
          {notes}
        </div>
        <div className="idc-under-soon" aria-hidden={active === 0} aria-live="polite">
          <p>
            <strong>Coming soon</strong>
          </p>
          <p>A new guide will fill this card.</p>
        </div>
      </div>
    </div>
  )
}
