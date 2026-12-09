import { useProfileStore } from '../store/profile-store'
import './checklist.css'

/**
 * Tick-off list: rose satin-sheen box, tick draws on, the line is struck through.
 * Ticks live in the profile store as check-1, check-2…, so this list and the one on the
 * Vanity page are the same list: tick one and the other follows. Kept on this device.
 */
export function Checklist({ items }: { items: string[] }) {
  const ticks = useProfileStore((s) => s.checklistState)
  const toggleTick = useProfileStore((s) => s.toggleTick)
  return (
    <ul className="ck">
      {items.map((t, i) => {
        const id = `check-${i + 1}`
        return (
          <li key={id}>
            <label className="ck-row">
              <input type="checkbox" checked={ticks[id] ?? false} onChange={() => toggleTick('checklist', id)} />
              <span className="ck-box" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M6 12.5l4 4 8-9" />
                </svg>
              </span>
              <span className="ck-txt">
                <span className="ck-line">{t}</span>
              </span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}
