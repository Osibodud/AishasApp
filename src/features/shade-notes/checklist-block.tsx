import type { BlockOf } from '../../lib/validation'
import { useProfileStore } from '../../store/profile-store'

export function ChecklistBlock({ block }: { block: BlockOf<'checklist'> }) {
  const ticks = useProfileStore((s) =>
    block.store === 'prep' ? s.prepRoutineState : s.checklistState,
  )
  const toggleTick = useProfileStore((s) => s.toggleTick)
  const done = block.items.filter((item) => ticks[item.id]).length

  return (
    <section className="card">
      {block.title && <h2 className="guide-text">{block.title}</h2>}
      <p className="muted" aria-live="polite">
        {done} of {block.items.length} done
      </p>
      {block.items.map((item) => (
        <label key={item.id} className="option">
          <input
            type="checkbox"
            checked={ticks[item.id] ?? false}
            onChange={() => toggleTick(block.store, item.id)}
          />
          <span className="guide-text">{item.label}</span>
        </label>
      ))}
    </section>
  )
}
