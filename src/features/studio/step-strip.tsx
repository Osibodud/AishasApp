import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { VideoFacade } from '../video/video-facade'
import { LAYERS, type Zone } from './zones'

interface StepStripProps {
  zones: Zone[]
  activeId: string | null
  onActiveChange: (id: string) => void
}

const layerLabel = (zone: Zone) => LAYERS.find((l) => l.id === zone.layer)?.label ?? ''

/**
 * Swipeable step cards under the face. Swiping to a card lights up its zone; tapping a zone
 * on the face scrolls here. Placement tips, products, brushes and videos come from the
 * guide content: until that is loaded they show as clearly marked placeholders.
 */
export function StepStrip({ zones, activeId, onActiveChange }: StepStripProps) {
  const stripRef = useRef<HTMLDivElement>(null)
  const ignoreScrollUntil = useRef(0)
  const frame = useRef(0)

  // Bring the active card into view when the selection comes from the face.
  useEffect(() => {
    const strip = stripRef.current
    const card = strip?.querySelector<HTMLElement>(`[data-zone="${activeId ?? ''}"]`)
    if (!strip || !card) return
    const target = card.offsetLeft - (strip.clientWidth - card.clientWidth) / 2
    if (Math.abs(strip.scrollLeft - target) < 4) return
    ignoreScrollUntil.current = Date.now() + 700
    strip.scrollTo?.({ left: target, behavior: 'smooth' })
  }, [activeId])

  function onScroll() {
    if (Date.now() < ignoreScrollUntil.current) return
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const strip = stripRef.current
      if (!strip) return
      const centre = strip.scrollLeft + strip.clientWidth / 2
      let best: { id: string; distance: number } | null = null
      for (const card of strip.querySelectorAll<HTMLElement>('[data-zone]')) {
        const distance = Math.abs(card.offsetLeft + card.clientWidth / 2 - centre)
        const id = card.dataset.zone
        if (id && (!best || distance < best.distance)) best = { id, distance }
      }
      if (best && best.id !== activeId) onActiveChange(best.id)
    })
  }

  return (
    <div className="step-strip" ref={stripRef} onScroll={onScroll} aria-label="Steps">
      {zones.map((zone, i) => (
        <article
          key={zone.id}
          data-zone={zone.id}
          className={`step-card zone-${zone.colour}${zone.id === activeId ? ' is-active' : ''}`}
          aria-current={zone.id === activeId ? 'step' : undefined}
          onClick={() => onActiveChange(zone.id)}
        >
          <div className="step-body">
            <p className="step-meta">
              Step {i + 1} of {zones.length} · {layerLabel(zone)}
            </p>
            <h2 className="step-title">
              <span className="zone-dot" aria-hidden="true" />
              {zone.name}
            </h2>
            <p className="step-area">
              {zone.colourName} zone · {zone.area}
            </p>
            <p className="step-tip guide-text">Aisha’s placement tip goes here.</p>
            <dl className="step-facts">
              <div>
                <dt>Product</dt>
                <dd>[To add]</dd>
              </div>
              <div>
                <dt>Brush</dt>
                <dd>[To add]</dd>
              </div>
            </dl>
          </div>
          <VideoFacade title={`Watch me: ${zone.name}`} caption="Watch me" />
        </article>
      ))}
      <Link to="/modules" className="step-card step-more">
        <span className="step-title">Full guide</span>
        <span className="step-area">All modules, quizzes and checklists</span>
        <span className="step-more-arrow" aria-hidden="true">
          →
        </span>
      </Link>
    </div>
  )
}
