import { useState } from 'react'
import type { BlockOf } from '../../../lib/validation'

export function StepsBlock({ block }: { block: BlockOf<'steps'> }) {
  const [index, setIndex] = useState(0)
  const step = block.steps[index]
  if (!step) return null
  const last = block.steps.length - 1

  return (
    <section className="card" aria-label={block.title ?? 'Steps'}>
      {block.title && <h2 className="guide-text">{block.title}</h2>}
      <p className="muted" aria-live="polite">
        Step {index + 1} of {block.steps.length}
      </p>
      <div className="guide-text">
        <h3>{step.title}</h3>
        <p>{step.body}</p>
      </div>
      <div className="row">
        <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          Back
        </button>
        <button type="button" disabled={index === last} onClick={() => setIndex(index + 1)}>
          Next
        </button>
      </div>
    </section>
  )
}
