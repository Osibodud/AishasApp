import { ACNE_HINT, FORMULA_HINTS, SENSITIVE_HINT } from './skin-quiz'
import { SHADE_HINTS } from './undertone-quiz'
import type { SkinType, Undertone } from '../types/enums'
import type { BaseCheck } from '../types/profile'

export interface IdInputs {
  undertone: Undertone | null
  skinType: SkinType | null
  isSensitive: boolean
  isAcneProne: boolean
  baseCheck: BaseCheck | null
}

export interface IdSummary {
  /** One line per thing to look for when buying, built from every quiz taken so far. */
  lookFor: { label: string; text: string }[]
  /** The Module 3 kit, shortened for the card ("Corrector: Medium Peach Concealer"). */
  kit: { label: string; text: string; muted: boolean }[]
  /** Quizzes done out of 3 (undertone, skin, base kit). */
  done: number
}

/** "Setting Kit: Pressed Powder + Fluffy Brush (e.g. …)" -> "Pressed Powder + Fluffy Brush". */
function short(line: string): string {
  return line.replace(/^[^:]+:\s*/, '').replace(/\s*\(.*\)\s*$/, '')
}

/**
 * Turns the saved quiz answers into what the ID card shows. It combines answers, so the card
 * says more than the raw fields: shade letters from undertone, formula advice from skin type
 * plus the sensitive / acne flags, and the kit with the Module 3 picks.
 */
export function summariseId(i: IdInputs): IdSummary {
  const lookFor: IdSummary['lookFor'] = []
  if (i.undertone) lookFor.push({ label: 'Shades', text: SHADE_HINTS[i.undertone] })
  if (i.skinType) {
    const text = [
      FORMULA_HINTS[i.skinType],
      ...(i.isSensitive ? [SENSITIVE_HINT] : []),
      ...(i.isAcneProne ? [ACNE_HINT] : []),
    ].join(' · ')
    lookFor.push({ label: 'Formulas', text })
  }
  const b = i.baseCheck
  const kit: IdSummary['kit'] = b
    ? [
        { label: 'Corrector', text: short(b.corrector), muted: /not needed/i.test(b.corrector) },
        { label: 'Setting', text: short(b.setting), muted: false },
        { label: 'Blush', text: short(b.blush), muted: false },
      ]
    : []
  const done = [i.undertone, i.skinType, i.baseCheck].filter(Boolean).length
  return { lookFor, kit, done }
}
