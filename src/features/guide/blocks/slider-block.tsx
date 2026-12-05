import { useId, useState } from 'react'
import type { BlockOf } from '../../../lib/validation'

export function SliderBlock({ block }: { block: BlockOf<'slider'> }) {
  const [position, setPosition] = useState(50)
  const id = useId()

  return (
    <section className="card">
      {block.title && <h2 className="guide-text">{block.title}</h2>}
      <div className="slider guide-text">
        <div className="slider-panel">
          <strong>{block.rightLabel}</strong>
          <p>{block.rightText}</p>
        </div>
        <div
          className="slider-panel slider-wrong"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <strong>{block.wrongLabel}</strong>
          <p>{block.wrongText}</p>
        </div>
      </div>
      <label htmlFor={id} className="muted">
        Drag to compare {block.wrongLabel} and {block.rightLabel}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
      />
    </section>
  )
}
