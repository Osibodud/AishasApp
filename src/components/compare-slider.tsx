import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import './compare-slider.css'

export type CompareId = 'ashy' | 'two-toned'

const COMPARES: Record<
  CompareId,
  { wrong: string; right: string; wrongLabel: string; rightLabel: string; note: string }
> = {
  ashy: {
    wrong: '/zones/compare-ashy.webp',
    right: '/zones/compare-match.webp',
    wrongLabel: 'Too light, ashy',
    rightLabel: 'True match',
    note: 'Drag across her face. A shade that is too light turns grey and ashy against the deeper hairline and jaw. Her true match disappears into her skin.',
  },
  'two-toned': {
    wrong: '/zones/compare-two-toned.webp',
    right: '/zones/compare-match.webp',
    wrongLabel: 'Face only',
    rightLabel: 'Face and neck matched',
    note: 'Drag across her face. Match only your face and a lighter line shows at the jaw, so your neck and chest look like a different shade.',
  },
}

const clamp = (v: number) => Math.min(100, Math.max(0, v))

/** Drag-to-compare photo: the "wrong" look on the left of the handle, the "right" look on the right. */
export function CompareSlider({ id }: { id: CompareId }) {
  const c = COMPARES[id]
  const box = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState(50)
  const dragging = useRef(false)

  const fromEvent = (e: PointerEvent) => {
    const r = box.current?.getBoundingClientRect()
    if (r && r.width) setPos(clamp(((e.clientX - r.left) / r.width) * 100))
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setPos((p) => clamp(p - 5))
    else if (e.key === 'ArrowRight') setPos((p) => clamp(p + 5))
    else if (e.key === 'Home') setPos(0)
    else if (e.key === 'End') setPos(100)
    else return
    e.preventDefault()
  }

  return (
    <figure className="cs">
      <div
        className="cs-box"
        ref={box}
        style={{ ['--p' as string]: `${pos}%` }}
        onPointerDown={(e) => {
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          fromEvent(e)
        }}
        onPointerMove={(e) => dragging.current && fromEvent(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <img className="cs-img" src={c.right} alt="" draggable={false} />
        <div className="cs-over">
          <img className="cs-img" src={c.wrong} alt="" draggable={false} />
        </div>
        <span className="cs-tag cs-tag-l">{c.wrongLabel}</span>
        <span className="cs-tag cs-tag-r">{c.rightLabel}</span>
        <div
          className="cs-handle"
          role="slider"
          tabIndex={0}
          aria-label={`Compare: ${c.wrongLabel} and ${c.rightLabel}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          onKeyDown={onKey}
        >
          <span className="cs-knob" aria-hidden="true">
            ‹ ›
          </span>
        </div>
      </div>
      <figcaption>{c.note}</figcaption>
    </figure>
  )
}
