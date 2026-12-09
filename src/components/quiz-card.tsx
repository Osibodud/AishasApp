import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { QuizQuestion, QuizSwatch } from '../lib/quiz-types'
import { QuizArtSvg } from './quiz-art'
import './quiz-card.css'

/** Time the chosen answer stays lit before the card moves on, then the length of the fade out. */
const HOLD_MS = 650
const LEAVE_MS = 320

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
      <path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 2.5z" />
      <path d="M18.5 15l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6z" opacity="0.7" />
    </svg>
  )
}

function Swatch({ s }: { s: QuizSwatch }) {
  if (s.kind === 'colour') {
    return (
      <span
        className="uq-swatch uq-swatch-colour"
        style={{ background: `linear-gradient(135deg, ${s.colours[0]}, ${s.colours[1]})` }}
        aria-hidden="true"
      />
    )
  }
  if (s.kind === 'art') {
    return (
      <span className="uq-swatch uq-swatch-art" aria-hidden="true">
        <QuizArtSvg art={s.art} />
      </span>
    )
  }
  if (s.kind === 'metal') {
    const metals = s.metal === 'both' ? ['gold', 'silver'] : [s.metal]
    return (
      <span className="uq-swatch uq-swatch-metal" aria-hidden="true">
        {metals.map((m) => (
          <img key={m} src={`/jewellery/huggie-${m}.webp`} alt="" draggable={false} />
        ))}
      </span>
    )
  }
  const fabrics = s.fabric === 'both' ? ['white', 'cream'] : [s.fabric]
  return (
    <span className="uq-swatch uq-swatch-fabric" aria-hidden="true">
      {fabrics.map((f) => (
        <i key={f} className={`uq-fabric uq-fabric-${f}`} />
      ))}
    </span>
  )
}

/** What the result screen shows, built from the picked option index of each question. */
export interface QuizResultView {
  /** Bold editorial heading, e.g. "Your Likely Undertone: <em>Warm</em>". */
  heading: ReactNode
  /** Banner under the heading (swatch image, chips...). */
  body?: ReactNode
  note?: string
  saveLabel: string
  /** Shown on the disabled button once saved. Defaults to "Saved to My Face Card ✓". */
  savedLabel?: string
  /** True when this exact result is already on the Face Card. */
  isSaved: boolean
  save: () => void
}

interface Props {
  title: string
  idleSubtitle: string
  /** e.g. "Saved: Warm ✓" once the reader has a saved result, otherwise null. */
  savedLabel: string | null
  questions: QuizQuestion[]
  buildResult: (picks: number[]) => QuizResultView
  label: string
}

/**
 * Inline quiz card used in the guide: collapsed invitation -> one question at a time (auto-advance)
 * -> result with a save button. Content and scoring come from the caller.
 */
export function QuizCard({ title, idleSubtitle, savedLabel, questions, buildResult, label }: Props) {
  const bodyId = useId()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null))
  const [justSaved, setJustSaved] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const timer2 = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const stage = useRef<HTMLDivElement>(null)
  const stageIn = useRef<HTMLDivElement>(null)
  const total = questions.length
  const finished = step >= total

  useEffect(
    () => () => {
      clearTimeout(timer.current)
      clearTimeout(timer2.current)
    },
    [],
  )

  // Glide the card's height between questions instead of jumping.
  useLayoutEffect(() => {
    const outer = stage.current
    const inner = stageIn.current
    if (!outer || !inner || typeof ResizeObserver === 'undefined') return
    outer.style.height = `${inner.offsetHeight}px`
    const ro = new ResizeObserver(() => {
      outer.style.height = `${inner.offsetHeight}px`
    })
    ro.observe(inner)
    return () => ro.disconnect()
  }, [open])

  const picks = answers.filter((a): a is number => a != null)
  const result = finished && picks.length === total ? buildResult(picks) : null
  const question = questions[step]

  const pick = (q: number, o: number) => {
    if (timer.current) return
    setAnswers((a) => a.map((v, i) => (i === q ? o : v)))
    // Let the chosen answer register, fade the question out, then bring the next one in.
    timer.current = setTimeout(() => setLeaving(true), HOLD_MS)
    timer2.current = setTimeout(() => {
      timer.current = undefined
      setLeaving(false)
      setStep(q + 1)
    }, HOLD_MS + LEAVE_MS)
  }

  const back = () => {
    clearTimeout(timer.current)
    clearTimeout(timer2.current)
    timer.current = undefined
    setLeaving(false)
    if (step === 0) setOpen(false)
    else setStep(step - 1)
  }

  const toggle = () => {
    if (open) return setOpen(false)
    setStep(0)
    setAnswers(questions.map(() => null))
    setJustSaved(false)
    setOpen(true)
  }

  const isSaved = justSaved || !!result?.isSaved

  return (
    <section className="uq" data-open={open ? '' : undefined} aria-label={label}>
      <button type="button" className="uq-invite" aria-expanded={open} aria-controls={bodyId} onClick={toggle}>
        <span className="uq-badge">
          <SparkleIcon />
        </span>
        <span className="uq-invite-text">
          <strong>{title}</strong>
          <span>{savedLabel ?? idleSubtitle}</span>
        </span>
        <span className="uq-pill">
          {savedLabel && !open ? 'Retake' : 'Start'}
          <span className="uq-chev" aria-hidden="true">
            ▾
          </span>
        </span>
      </button>

      <div className="uq-collapse" id={bodyId} aria-hidden={!open}>
        <div className="uq-collapse-inner" inert={!open}>
          <div className="uq-bar" role="presentation">
            {questions.map((_, i) => (
              <span key={i} className={i < step || answers[i] != null ? 'is-done' : ''} />
            ))}
          </div>

          <div className="uq-stage" ref={stage}>
            <div className="uq-stage-in" ref={stageIn}>
              {!finished && question && (
                <div className={`uq-question${leaving ? ' is-leaving' : ''}`} key={step}>
                  <button type="button" className="uq-back" onClick={back}>
                    ‹ Back
                  </button>
                  <p className="uq-step">
                    Step {step + 1} of {total}
                  </p>
                  <h3 className="uq-prompt">{question.prompt}</h3>
                  <div className="uq-options" role="radiogroup" aria-label={question.prompt}>
                    {question.options.map((o, i) => (
                      <button
                        key={o.label}
                        type="button"
                        role="radio"
                        aria-checked={answers[step] === i}
                        className={`uq-option${answers[step] === i ? ' is-on' : ''}${o.swatch ? '' : ' no-swatch'}`}
                        onClick={() => pick(step, i)}
                      >
                        {o.swatch && <Swatch s={o.swatch} />}
                        <span className="uq-option-label">{o.label}</span>
                        <span className="uq-radio" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  <p className="uq-hint">Auto-advances after you select an answer.</p>
                </div>
              )}

              {result && (
                <div className="uq-result">
                  <button type="button" className="uq-back" onClick={back}>
                    ‹ Back
                  </button>
                  <p className="uq-step">Your result</p>
                  <h3 className="uq-result-title">{result.heading}</h3>
                  {result.body}
                  {result.note && <p className="uq-tie">{result.note}</p>}
                  <button
                    type="button"
                    className="uq-save"
                    disabled={isSaved}
                    onClick={() => {
                      result.save()
                      setJustSaved(true)
                    }}
                  >
                    {isSaved ? (result.savedLabel ?? 'Saved to My Face Card ✓') : result.saveLabel}
                  </button>
                  <button type="button" className="uq-link" onClick={() => setOpen(false)}>
                    Collapse Quiz ▴
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
