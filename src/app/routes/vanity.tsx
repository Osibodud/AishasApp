import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { CheckIcon, ChevronLeftIcon } from '../../components/icons'
import { Checklist } from '../../components/checklist'
import { IdCardCarousel } from '../../components/id-card-carousel'
import { MODULES } from '../../content/new-modules'
import { summariseId } from '../../lib/beauty-id'
import { useProfileStore } from '../../store/profile-store'
import { useSessionStore } from '../../store/session-store'
import './vanity-id.css'

/** Module 3's quiz fills these lines on the card (kit labels from lib/beauty-id). */
const KIT_ROWS = [
  ['Corrector', 'Corrector'],
  ['Blush', 'Blush'],
] as const

const STARTER_LAYERS = ['Moisture', 'Foundation', 'Bronzer', 'Concealer']
// The same list as Module 2's Shade Match Checklist (shared ticks).
const CHECKLIST: string[] =
  MODULES.flatMap((m) => m.blocks).flatMap((b) => (b.type === 'checklist' ? [b.items] : []))[0] ?? []

/** My Vanity tab: Face Card, My Shade Notes and the Shade Match Checklist. */
export default function Vanity() {
  const navigate = useNavigate()
  const {
    undertone,
    skinType,
    isSensitive,
    isAcneProne,
    faceShape,
    baseCheck,
    shadeNotes,
  } = useProfileStore()
  const { seedShadeNotes, addShadeNote, updateShadeNote } = useProfileStore.getState()
  const isCardEmpty = !undertone && !skinType && !faceShape && !baseCheck
  const id = summariseId({ undertone, skinType, isSensitive, isAcneProne, baseCheck })
  const shades = id.lookFor.find((l) => l.label === 'Shades')?.text

  useEffect(() => seedShadeNotes(STARTER_LAYERS), [seedShadeNotes])

  return (
    <main className="page vanity">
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
          <h1 className="vanity-title">Face Card</h1>
        </div>
      </header>

      <IdCardCarousel
        front={
          <>
<header className="id-top">
          <h2 className="id-brand">Placement &amp; Shade Match</h2>
          <span className="id-chip" aria-hidden="true" />
        </header>
        <p className="id-member">Face Card</p>
        <dl className="id-traits">
          <div>
            <dt>Undertone</dt>
            <dd className="id-undertone">
              {undertone ? (
                <>
                  <span>{undertone}</span>
                  <img
                    className="id-swatch"
                    src={`/swatches/colours/${undertone.toLowerCase()}.webp`}
                    alt=""
                    draggable={false}
                  />
                </>
              ) : (
                'Not set'
              )}
            </dd>
          </div>
          <div>
            <dt>Shades</dt>
            <dd>{shades ?? 'Not set'}</dd>
          </div>
          <div>
            <dt>Skin</dt>
            <dd>
              {skinType ?? 'Not set'}
              {skinType && isSensitive && <span className="id-flag">Sensitive</span>}
              {skinType && isAcneProne && <span className="id-flag">Acne-prone</span>}
            </dd>
          </div>
          <div>
            <dt>Shape</dt>
            <dd>{faceShape ?? 'Not set'}</dd>
          </div>
          {KIT_ROWS.map(([key, title]) => {
            const row = id.kit.find((k) => k.label === key)
            return (
              <div key={key}>
                <dt>{title}</dt>
                <dd className={row?.muted ? 'id-muted' : undefined}>{row?.text ?? 'Not set'}</dd>
              </div>
            )
          })}
        </dl>
        <p className="id-foot">
          <span className="id-progress" aria-label={`${id.done} of 3 quizzes done`}>
            {[0, 1, 2].map((n) => (
              <i key={n} className={n < id.done ? 'is-on' : undefined} />
            ))}
          </span>
        </p>
          </>
        }
        notes={
          (id.lookFor.length > 0 || undertone || skinType || baseCheck) ? (
        <div className="id-notes">
          {id.lookFor
            .filter((l) => l.label !== 'Shades')
            .map((l) => (
            <p key={l.label}>
              <strong>{l.label}:</strong> {l.text}
            </p>
          ))}
          <p className="id-retakes">
            {undertone && (
              <Link to="/new/1" replace>
                Retake undertone
              </Link>
            )}
            {skinType && (
              <Link to="/new/2" replace>
                Retake skin
              </Link>
            )}
            {baseCheck && (
              <Link to="/new/3" replace>
                Retake kit
              </Link>
            )}
          </p>
        </div>
          ) : null
        }
      />
      {isCardEmpty && (
        <div className="id-actions">
          <Link to="/new/1" replace className="text-link">
            Take the quizzes to fill your card
          </Link>
        </div>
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

      <h2 className="section-title">Shade Match Checklist</h2>
      <Checklist items={CHECKLIST} />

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
