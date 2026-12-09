import { useProfileStore } from '../store/profile-store'
import { ACNE_HINT, FORMULA_HINTS, SENSITIVE_HINT, SKIN_QUESTIONS } from '../lib/skin-quiz'
import { QuizCard } from './quiz-card'

/** Module 2: the skin type quiz. Saving writes skin type, sensitive and acne-prone flags to the Face Card. */
export function SkinQuiz() {
  const savedType = useProfileStore((s) => s.skinType)
  const savedSensitive = useProfileStore((s) => s.isSensitive)
  const savedAcne = useProfileStore((s) => s.isAcneProne)
  const setSkin = useProfileStore((s) => s.setSkin)
  const [q1, q2, q3] = SKIN_QUESTIONS
  return (
    <QuizCard
      label="Skin type quiz"
      title="Interactive: Skin Type Quiz"
      idleSubtitle="3 quick taps to find your skin type"
      savedLabel={savedType ? `Saved: ${savedType} ✓` : null}
      questions={SKIN_QUESTIONS}
      buildResult={(picks) => {
        const skinType = q1.options[picks[0]!]!.value
        const isSensitive = q2.options[picks[1]!]!.value
        const isAcneProne = q3.options[picks[2]!]!.value
        const chips = [
          FORMULA_HINTS[skinType],
          ...(isSensitive ? [SENSITIVE_HINT] : []),
          ...(isAcneProne ? [ACNE_HINT] : []),
        ]
        return {
          heading: (
            <>
              Your Skin Type: <em>{skinType}</em>
            </>
          ),
          body: (
            <>
              <div className="uq-chips">
                {isSensitive && <span className="uq-chip">Sensitive</span>}
                {isAcneProne && <span className="uq-chip">Acne-prone</span>}
              </div>
              <p className="uq-letters uq-look">
                Look for: <strong>{chips.join(' · ')}</strong>
              </p>
            </>
          ),
          saveLabel: 'Save to My Face Card ✓',
          isSaved: savedType === skinType && savedSensitive === isSensitive && savedAcne === isAcneProne,
          save: () => setSkin(skinType, isSensitive, isAcneProne),
        }
      }}
    />
  )
}
