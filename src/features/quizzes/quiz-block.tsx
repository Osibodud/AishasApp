import { useId, useState } from 'react'
import { scoreFaceShape, scoreSkinType, scoreUndertone } from '../../lib/quizzes'
import type { BlockOf } from '../../lib/validation'
import { useProfileStore } from '../../store/profile-store'

/** Picks the chosen option's value per question; questions not yet answered are skipped. */
function pick<V extends string>(
  questions: { options: { value: V }[] }[],
  selected: Record<number, number>,
): V[] {
  return questions.flatMap((q, i) => {
    const value = q.options[selected[i] ?? -1]?.value
    return value === undefined ? [] : [value]
  })
}

export function QuizBlock({ block }: { block: BlockOf<'quiz'> }) {
  const groupId = useId()
  const [selected, setSelected] = useState<Record<number, number>>({})
  const [isSensitive, setIsSensitive] = useState(false)
  const [isAcneProne, setIsAcneProne] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const { setUndertone, setSkin, setFaceShape } = useProfileStore.getState()

  const isComplete = block.questions.every((_, i) => selected[i] !== undefined)

  function submit() {
    switch (block.kind) {
      case 'undertone': {
        const r = scoreUndertone(pick(block.questions, selected))
        if (!r) return
        setUndertone(r.result)
        setMessage(
          `Your undertone: ${r.result}.` +
            (r.needsSwatchTest ? ' Mixed answers: confirm with the swatch test.' : ''),
        )
        return
      }
      case 'skinType': {
        const r = scoreSkinType(pick(block.questions, selected), { isSensitive, isAcneProne })
        if (!r) return
        setSkin(r.skinType, r.isSensitive, r.isAcneProne)
        const flags = [r.isSensitive && 'sensitive', r.isAcneProne && 'acne-prone'].filter(Boolean)
        setMessage(
          `Your skin type: ${r.skinType}.` + (flags.length ? ` Flags: ${flags.join(', ')}.` : ''),
        )
        return
      }
      case 'faceShape': {
        const r = scoreFaceShape(pick(block.questions, selected))
        if (!r) return
        setFaceShape(r.result)
        setMessage(
          `Your face shape: ${r.result}.` +
            (r.needsMirrorCheck
              ? ` Also close: ${r.alsoClose.join(', ')}. Compare in a mirror to confirm.`
              : ''),
        )
        return
      }
    }
  }

  return (
    <section className="card">
      {block.title && <h2 className="guide-text">{block.title}</h2>}
      {block.questions.map((q, qi) => (
        <fieldset key={qi}>
          <legend className="guide-text">{q.prompt}</legend>
          {q.options.map((o, oi) => (
            <label key={oi} className="option">
              <input
                type="radio"
                name={`${groupId}-${qi}`}
                checked={selected[qi] === oi}
                onChange={() => {
                  setSelected({ ...selected, [qi]: oi })
                  setMessage(null)
                }}
              />
              <span className="guide-text">{o.label}</span>
            </label>
          ))}
        </fieldset>
      ))}
      {block.kind === 'skinType' && (
        <fieldset>
          <legend>Also true for me</legend>
          <label className="option">
            <input
              type="checkbox"
              checked={isSensitive}
              onChange={(e) => setIsSensitive(e.target.checked)}
            />
            <span>Sensitive skin</span>
          </label>
          <label className="option">
            <input
              type="checkbox"
              checked={isAcneProne}
              onChange={(e) => setIsAcneProne(e.target.checked)}
            />
            <span>Acne-prone</span>
          </label>
        </fieldset>
      )}
      <button type="button" disabled={!isComplete} onClick={submit}>
        See my result
      </button>
      {message && (
        <p role="status" className="result">
          {message}
        </p>
      )}
    </section>
  )
}
