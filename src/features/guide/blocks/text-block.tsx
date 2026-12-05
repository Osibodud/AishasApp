import type { BlockOf } from '../../../lib/validation'

export function TextBlock({ block }: { block: BlockOf<'text'> }) {
  return (
    <section className="card guide-text">
      {block.title && <h2>{block.title}</h2>}
      <p>{block.body}</p>
    </section>
  )
}
