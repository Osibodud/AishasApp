import type { BlockOf } from '../../lib/validation'
import { useProfileStore } from '../../store/profile-store'
import type { ShadeNote } from '../../types/profile'

const FIELDS: { key: keyof Omit<ShadeNote, 'id' | 'isMatched'>; label: string }[] = [
  { key: 'brand', label: 'Brand' },
  { key: 'product', label: 'Product' },
  { key: 'myShade', label: 'My shade' },
  { key: 'notes', label: 'Notes' },
]

export function ShadeNotesBlock({ block }: { block: BlockOf<'shadeNotes'> }) {
  const notes = useProfileStore((s) => s.shadeNotes)
  const { addShadeNote, updateShadeNote, removeShadeNote } = useProfileStore.getState()

  return (
    <section className="card">
      {block.title && <h2 className="guide-text">{block.title}</h2>}
      {notes.length === 0 && <p className="muted">No shades saved yet.</p>}
      {notes.map((note, i) => (
        <div key={note.id} className="shade-row">
          {FIELDS.map(({ key, label }) => (
            <input
              key={key}
              type="text"
              value={note[key]}
              placeholder={label}
              aria-label={`${label}, row ${i + 1}`}
              autoComplete="off"
              onChange={(e) => updateShadeNote(note.id, { [key]: e.target.value })}
            />
          ))}
          <button
            type="button"
            aria-label={`Remove row ${i + 1}`}
            onClick={() => removeShadeNote(note.id)}
          >
            Remove
          </button>
        </div>
      ))}
      <button type="button" onClick={addShadeNote}>
        Add a shade
      </button>
    </section>
  )
}
