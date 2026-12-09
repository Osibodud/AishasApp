import { Link } from 'react-router'
import { BASE_QUESTIONS } from '../lib/base-quiz'
import { useProfileStore } from '../store/profile-store'
import type { BaseCheck } from '../types/profile'
import { QuizCard } from './quiz-card'

/** Module 3: "Your Base & Cheek Check". Saving adds the picks as rows in My Vanity's shade notes. */
export function BaseQuiz() {
  const saved = useProfileStore((s) => s.baseCheck)
  const setBaseCheck = useProfileStore((s) => s.setBaseCheck)
  const [q1, q2, q3] = BASE_QUESTIONS
  return (
    <QuizCard
      label="Base and cheek check"
      title="Interactive: Base & Cheek Check"
      idleSubtitle="3 quick taps to build your kit"
      savedLabel={saved ? 'Saved: Kit added ✓' : null}
      questions={BASE_QUESTIONS}
      buildResult={(picks) => {
        const next: BaseCheck = {
          corrector: q1.options[picks[0]!]!.value,
          setting: q2.options[picks[1]!]!.value,
          blush: q3.options[picks[2]!]!.value,
        }
        return {
          heading: (
            <>
              Your Base &amp; Cheek <em>Kit</em>
            </>
          ),
          body: (
            <>
              <ul className="uq-kit">
                {Object.values(next).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="uq-letters uq-look">
                Saving adds these to your Shade Notes in{' '}
                <Link to="/vanity" replace className="uq-inline-link">
                  My Vanity
                </Link>
                .
              </p>
            </>
          ),
          saveLabel: 'Add to My Shade Notes ✓',
          savedLabel: 'Added to My Shade Notes ✓',
          isSaved: !!saved && (Object.keys(next) as (keyof BaseCheck)[]).every((k) => saved[k] === next[k]),
          save: () => setBaseCheck(next),
        }
      }}
    />
  )
}
