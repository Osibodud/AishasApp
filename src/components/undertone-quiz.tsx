import { useProfileStore } from '../store/profile-store'
import { SHADE_HINTS, TIE_NOTE, UNDERTONE_QUESTIONS, scoreUndertone } from '../lib/undertone-quiz'
import { QuizCard } from './quiz-card'

/** Module 1: the undertone quiz. Saving writes the undertone to the Face Card. */
export function UndertoneQuiz() {
  const saved = useProfileStore((s) => s.undertone)
  const setUndertone = useProfileStore((s) => s.setUndertone)
  return (
    <QuizCard
      label="Undertone quiz"
      title="Interactive: Undertone Quiz"
      idleSubtitle="3 quick taps to find your match"
      savedLabel={saved ? `Saved: ${saved} ✓` : null}
      questions={UNDERTONE_QUESTIONS}
      buildResult={(picks) => {
        const votes = picks.map((p, i) => UNDERTONE_QUESTIONS[i]!.options[p]!.value)
        const { undertone, tie } = scoreUndertone(votes)
        return {
          heading: (
            <>
              Your Likely Undertone: <em>{undertone}</em>
            </>
          ),
          body: (
            <div className="uq-banner">
              <img src={`/swatches/colours/${undertone.toLowerCase()}.webp`} alt="" draggable={false} />
              <span className="uq-letters">
                Look for <strong>{SHADE_HINTS[undertone]}</strong>
              </span>
            </div>
          ),
          note: tie ? TIE_NOTE : undefined,
          saveLabel: 'Save to My Face Card ✓',
          isSaved: saved === undertone,
          save: () => setUndertone(undertone),
        }
      }}
    />
  )
}
