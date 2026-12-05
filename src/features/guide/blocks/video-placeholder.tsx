import type { BlockOf } from '../../../lib/validation'

/** Phase 5 replaces this with the facade. No video ID or YouTube request exists yet. */
export function VideoPlaceholder({ block }: { block: BlockOf<'video'> }) {
  return (
    <section className="card guide-text" aria-label="Video placeholder">
      <p className="muted">Video slot: {block.key}</p>
    </section>
  )
}
