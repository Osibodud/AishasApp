import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import type { UndertoneItem } from '../lib/module-content'
import './undertone-grid.css'

/** The five colour circles for this undertone, cut from the reference image in public/swatches/colours. */
function Smears({ name }: { name: string }) {
  return (
    <div className="ut-smears" aria-hidden="true">
      <img src={`/swatches/colours/${name.toLowerCase()}.webp`} alt="" draggable={false} />
    </div>
  )
}

/** The earring photos in public/jewellery: the real gold photo, and a silver recolour of it. */
const HOOP_SRC = {
  gold: '/jewellery/huggie-gold.webp',
  silver: '/jewellery/huggie-silver.webp',
} as const

function Hoops({ jewellery }: { jewellery: UndertoneItem['jewellery'] }) {
  const metals: (keyof typeof HOOP_SRC)[] =
    jewellery === 'Both' ? ['gold', 'silver'] : jewellery === 'Gold' ? ['gold'] : ['silver']
  return (
    <span className="ut-hoops" aria-hidden="true">
      {metals.map((m) => (
        <img key={m} src={HOOP_SRC[m]} alt="" width={168} height={225} draggable={false} />
      ))}
    </span>
  )
}

const JEWELLERY_LABEL = {
  Gold: 'Gold jewellery',
  Silver: 'Silver jewellery',
  Both: 'Both',
} as const

function Tag({ jewellery }: { jewellery: UndertoneItem['jewellery'] }) {
  return (
    <span className="ut-tag">
      <span className={`ut-coin ut-coin-${jewellery.toLowerCase()}`} aria-hidden="true" />
      {jewellery}
    </span>
  )
}

const SKIN_TONES = ['deep', 'medium', 'light'] as const

/** "Looks like on light / medium / deep skin": three photos to swipe through, with pink dots. */
function SkinLooks({ name }: { name: string }) {
  const [at, setAt] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const slug = name.toLowerCase()
  const go = (i: number) => {
    const el = track.current
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
  }
  return (
    <div className="ut-panel ut-looks">
      <h4 key={at} className="ut-looks-title">
        Looks like on {SKIN_TONES[at]} skin
      </h4>
      <div
        className="ut-looks-track"
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget
          setAt(Math.max(0, Math.min(2, Math.round(el.scrollLeft / el.clientWidth))))
        }}
      >
        {SKIN_TONES.map((t, i) => (
          <img
            key={t}
            className={at === i ? 'is-on' : ''}
            src={`/swatches/skin/${slug}-${t}.webp`}
            alt={`${name} undertone on ${t} skin`}
            width={309}
            height={170}
            draggable={false}
          />
        ))}
      </div>
      <div className="ut-dots" role="tablist" aria-label="Skin depth">
        {SKIN_TONES.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={at === i}
            aria-label={`${t} skin`}
            className={at === i ? 'is-on' : ''}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </div>
  )
}

/** The detail shown when a card is opened. */
function Details({ it }: { it: UndertoneItem }) {
  return (
    <div className="ut-more">
      {it.spot.length > 0 && (
        <>
          <h4>How to spot it</h4>
          <ul>
            {it.spot.map((s, j) => (
              <li key={j}>{s}</li>
            ))}
          </ul>
        </>
      )}
      <div className="ut-panel">
        <h4>Usually suits</h4>
        <div className="ut-suits">
          <Hoops jewellery={it.jewellery} />
          <div>
            <strong>{JEWELLERY_LABEL[it.jewellery]}</strong>
            {it.suitsNote && <span>{it.suitsNote}</span>}
          </div>
        </div>
      </div>
      <SkinLooks name={it.name} />
      {it.risks.length > 0 && (
        <div className="ut-panel">
          <h4>What can go wrong</h4>
          <ul className="ut-risks">
            {it.risks.map((r, j) => (
              <li key={j}>
                <span className="ut-warn" aria-hidden="true">
                  !
                </span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

const OPEN_MS = 560
const OPEN_EASE = 'cubic-bezier(0.34, 1.56, 0.64, 1)'
const CLOSE_MS = 440
const CLOSE_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)'

/** Freeze the page's scroller exactly where it is while a card is open. */
function lockScroll(from: Element | null) {
  const scroller = from?.closest<HTMLElement>('.app-content') ?? null
  if (!scroller) return () => {}
  const top = scroller.scrollTop
  const prev = scroller.style.overflow
  scroller.style.overflow = 'hidden'
  return () => {
    scroller.style.overflow = prev
    scroller.scrollTop = top
  }
}

interface Opened {
  index: number
  from: DOMRect
}

/**
 * The undertone cards: a 2x2 grid. Tapping a card opens it as a centred pop-up above the whole
 * page: the card grows from its own spot to the centre with a little spring, and shrinks back
 * when closed. The page underneath never moves.
 */
export function UndertoneGrid({ items }: { items: UndertoneItem[] }) {
  const [opened, setOpened] = useState<Opened | null>(null)
  const [closing, setClosing] = useState(false)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const sheet = useRef<HTMLDivElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const unlock = useRef<() => void>(() => {})
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const open = (index: number) => {
    const card = cards.current[index]
    if (!card || opened) return
    unlock.current = lockScroll(card)
    setClosing(false)
    setOpened({ index, from: card.getBoundingClientRect() })
  }

  // Where the card is drawn from (and shrinks back to), relative to the centred sheet.
  const fromTransform = (from: DOMRect, to: DOMRect) => {
    const dx = from.left + from.width / 2 - (to.left + to.width / 2)
    const dy = from.top + from.height / 2 - (to.top + to.height / 2)
    return `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`
  }

  useLayoutEffect(() => {
    const el = sheet.current
    if (!opened || closing || !el) return
    // Show everything without scrolling: shrink the content just enough to fit the screen.
    const inner = el.querySelector<HTMLElement>('.ut-sheet-inner')
    if (inner) {
      const avail = window.innerHeight * 0.94
      let z = 1
      inner.style.zoom = ''
      for (let n = 0; n < 4 && el.offsetHeight > avail; n++) {
        z *= (avail / el.offsetHeight) * 0.99
        inner.style.zoom = String(z)
      }
    }
    const to = el.getBoundingClientRect()
    const still = reduce()
    el.animate(
      still
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ transform: fromTransform(opened.from, to) }, { transform: 'translate(-50%, -50%)' }],
      { duration: still ? 160 : OPEN_MS, easing: still ? 'linear' : OPEN_EASE },
    )
    scrim.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'both' })
    closeBtn.current?.focus({ preventScroll: true })
  }, [opened, closing])

  const close = () => {
    const el = sheet.current
    if (!opened || closing || !el) return
    setClosing(true)
    const card = cards.current[opened.index]
    const from = card?.getBoundingClientRect() ?? opened.from
    const still = reduce()
    const here = el.getBoundingClientRect()
    const sx = from.width / here.width
    const sy = from.height / here.height
    const anim = el.animate(
      still
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { transform: 'translate(-50%, -50%)', opacity: 1, borderRadius: '1.6rem' },
            {
              transform: fromTransform(from, here),
              opacity: 1,
              offset: 0.7,
              borderRadius: `${22.4 / sx}px / ${22.4 / sy}px`,
            },
            {
              transform: fromTransform(from, here),
              opacity: 0,
              borderRadius: `${22.4 / sx}px / ${22.4 / sy}px`,
            },
          ],
      { duration: still ? 140 : CLOSE_MS, easing: still ? 'linear' : CLOSE_EASE, fill: 'forwards' },
    )
    // The real card fades in underneath as the pop-up lands on it, so nothing pops.
    if (card && !still) {
      window.setTimeout(() => {
        card.classList.remove('is-away')
        card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: CLOSE_MS * 0.3, easing: 'ease-out' })
      }, CLOSE_MS * 0.6)
    }
    el.querySelector('.ut-sheet-inner')?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 160,
      fill: 'forwards',
    })
    scrim.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: CLOSE_MS,
      easing: 'ease-out',
      fill: 'forwards',
    })
    anim.onfinish = () => {
      unlock.current()
      unlock.current = () => {}
      setOpened(null)
      setClosing(false)
      card?.focus({ preventScroll: true })
    }
  }

  useEffect(() => {
    if (!opened) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  // Leaving the page with a card open still releases the scroll lock.
  useEffect(() => () => unlock.current(), [])

  const onCardKey = (e: KeyboardEvent, i: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      open(i)
    }
  }

  const it = opened ? items[opened.index] : undefined

  return (
    <>
      <div className="ut-grid">
        {items.map((card, i) => (
          <div
            key={i}
            ref={(el) => {
              cards.current[i] = el
            }}
            className={`ut-card${opened?.index === i ? ' is-away' : ''}`}
            role="button"
            tabIndex={0}
            aria-haspopup="dialog"
            aria-label={`${card.name} undertone`}
            onClick={() => open(i)}
            onKeyDown={(e) => onCardKey(e, i)}
          >
            <div className="ut-top">
              <Smears name={card.name} />
              <Tag jewellery={card.jewellery} />
            </div>
            <h3 className="ut-name">{card.name}</h3>
            <p className="ut-desc">{card.description}</p>
            <span className="ut-plus" aria-hidden="true" />
          </div>
        ))}
      </div>
      {opened &&
        it &&
        createPortal(
          <div className="ut-layer">
            <div className="ut-scrim" ref={scrim} onClick={close} />
            <div
              className="ut-sheet"
              ref={sheet}
              role="dialog"
              aria-modal="true"
              aria-label={`${it.name} undertone`}
            >
              <button
                type="button"
                className="ut-close"
                ref={closeBtn}
                onClick={close}
                aria-label="Close"
              />
              <div className="ut-sheet-inner">
                <div className="ut-top">
                  <Smears name={it.name} />
                  <Tag jewellery={it.jewellery} />
                </div>
                <h3 className="ut-name">{it.name}</h3>
                <p className="ut-desc">{it.description}</p>
                <Details it={it} />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
