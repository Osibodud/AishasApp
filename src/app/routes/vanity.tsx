import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CheckIcon, ChevronLeftIcon, ShareIcon } from '../../components/icons'
import { APP_NAME } from '../../lib/brand'
import { useProfileStore } from '../../store/profile-store'
import { useSessionStore } from '../../store/session-store'

const STARTER_LAYERS = ['Moisture', 'Foundation', 'Bronzer', 'Concealer']
// Same ids as the guide's checklist block, so ticks match in both places.
const CHECKLIST = Array.from({ length: 10 }, (_, i) => ({
  id: `check-${i + 1}`,
  label: `Checklist point ${i + 1} [from the guide]`,
}))

/** My Vanity tab: Beauty ID card, My Shade Notes and the Counter Checklist. */
export default function Vanity() {
  const navigate = useNavigate()
  const { undertone, skinType, faceShape, shadeNotes, checklistState } = useProfileStore()
  const { seedShadeNotes, addShadeNote, updateShadeNote, toggleTick } = useProfileStore.getState()
  const [isCounterMode, setIsCounterMode] = useState(false)
  const [shareNote, setShareNote] = useState<string | null>(null)
  const done = CHECKLIST.filter((c) => checklistState[c.id]).length
  const isCardEmpty = !undertone && !skinType && !faceShape

  useEffect(() => seedShadeNotes(STARTER_LAYERS), [seedShadeNotes])

  async function share() {
    const text =
      `My ${APP_NAME} Beauty ID: ` +
      `Undertone ${undertone ?? '?'}, Skin ${skinType ?? '?'}, Shape ${faceShape ?? '?'}`
    try {
      if (navigator.share) await navigator.share({ title: 'My Beauty ID', text })
      else setShareNote('Take a screenshot of your card to share it.')
    } catch {
      // closing the share sheet is not an error
    }
  }

  return (
    <main className={`page vanity${isCounterMode ? ' counter-mode' : ''}`}>
      <header className="vanity-head">
        <button
          type="button"
          className="icon-btn"
          aria-label="Back to guides"
          onClick={() => void navigate('/')}
        >
          <ChevronLeftIcon />
        </button>
        <div>
          <p className="vanity-kicker">My Vanity</p>
          <h1 className="vanity-title">Membership-style ID card</h1>
        </div>
      </header>

      <section className="id-card" aria-label="Beauty ID card">
        <h2 className="id-brand">{APP_NAME}</h2>
        <dl className="id-traits">
          <dt>Undertone:</dt>
          <dd>{undertone ?? 'Not set'}</dd>
          <dt>Skin:</dt>
          <dd>{skinType ?? 'Not set'}</dd>
          <dt>Shape:</dt>
          <dd>{faceShape ?? 'Not set'}</dd>
        </dl>
        <p className="id-foot">@itsurgrlaisha</p>
      </section>
      <div className="id-actions">
        {isCardEmpty ? (
          <Link to="/modules" className="text-link">
            Take the quizzes to fill your card
          </Link>
        ) : (
          <button type="button" className="pill-btn" onClick={() => void share()}>
            <ShareIcon /> Share my Beauty ID
          </button>
        )}
        <button
          type="button"
          className="pill-btn"
          aria-pressed={isCounterMode}
          onClick={() => setIsCounterMode(!isCounterMode)}
        >
          {isCounterMode ? 'Exit counter mode' : 'At-the-counter mode'}
        </button>
      </div>
      {shareNote && (
        <p className="muted" role="status">
          {shareNote}
        </p>
      )}

      <h2 className="section-title">Shade Notes Table</h2>
      <div className="shade-table" role="table" aria-label="My shade notes">
        <div className="shade-tr shade-th" role="row">
          <span role="columnheader">Layer</span>
          <span role="columnheader">My shade</span>
          <span role="columnheader">Match</span>
        </div>
        {shadeNotes.map((note, i) => (
          <div key={note.id} className="shade-tr" role="row">
            <span role="cell" className="shade-layer">
              <input
                type="text"
                value={note.product}
                placeholder="Layer"
                aria-label={`Layer, row ${i + 1}`}
                autoComplete="off"
                onChange={(e) => updateShadeNote(note.id, { product: e.target.value })}
              />
            </span>
            <span role="cell">
              <input
                type="text"
                value={note.myShade}
                placeholder="Brand & shade"
                aria-label={`My shade, row ${i + 1}`}
                autoComplete="off"
                onChange={(e) => updateShadeNote(note.id, { myShade: e.target.value })}
              />
            </span>
            <span role="cell">
              <button
                type="button"
                className={`match-btn${note.isMatched ? ' is-on' : ''}`}
                aria-pressed={note.isMatched}
                aria-label={`Matched, row ${i + 1}`}
                onClick={() => updateShadeNote(note.id, { isMatched: !note.isMatched })}
              >
                <CheckIcon />
              </button>
            </span>
          </div>
        ))}
      </div>
      <button type="button" className="text-btn" onClick={addShadeNote}>
        + Add a row
      </button>

      <h2 className="section-title">Counter Checklist</h2>
      <p className="muted" aria-live="polite">
        {done} of {CHECKLIST.length} done
      </p>
      <ul className="counter-list">
        {CHECKLIST.map((item) => (
          <li key={item.id}>
            <label className="counter-item">
              <input
                type="checkbox"
                checked={checklistState[item.id] ?? false}
                onChange={() => toggleTick('checklist', item.id)}
              />
              <span>{item.label}</span>
            </label>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="pill-btn sign-out"
        onClick={() => void useSessionStore.getState().signOut()}
      >
        Sign out
      </button>
    </main>
  )
}
