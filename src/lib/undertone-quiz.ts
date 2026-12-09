import type { Undertone } from '../types/enums'
import type { QuizQuestion } from './quiz-types'

export type UndertoneQuestion = QuizQuestion<Undertone>

export const UNDERTONE_QUESTIONS: UndertoneQuestion[] = [
  {
    prompt: 'Placeholder question 1: the inside of your arm',
    options: [
      { label: 'Golden / Yellow', value: 'Warm', swatch: { kind: 'colour', colours: ['#f1cf8e', '#c99a52'] } },
      { label: 'Red / Pink / Blue', value: 'Cool', swatch: { kind: 'colour', colours: ['#f2c3c3', '#c98590'] } },
      { label: 'Hard to call', value: 'Neutral', swatch: { kind: 'colour', colours: ['#f0d3c4', '#d1ab98'] } },
      { label: 'Greenish / Grey cast', value: 'Olive', swatch: { kind: 'colour', colours: ['#c9c29a', '#8d8a6c'] } },
    ],
  },
  {
    prompt: 'Placeholder question 2: the jewellery test',
    options: [
      { label: 'Gold looks better', value: 'Warm', swatch: { kind: 'metal', metal: 'gold' } },
      { label: 'Silver looks better', value: 'Cool', swatch: { kind: 'metal', metal: 'silver' } },
      { label: 'Both work', value: 'Neutral', swatch: { kind: 'metal', metal: 'both' } },
    ],
  },
  {
    prompt: 'Placeholder question 3: the fabric test',
    options: [
      { label: 'Bright white', value: 'Cool', swatch: { kind: 'fabric', fabric: 'white' } },
      { label: 'Cream', value: 'Warm', swatch: { kind: 'fabric', fabric: 'cream' } },
      { label: 'Both', value: 'Neutral', swatch: { kind: 'fabric', fabric: 'both' } },
    ],
  },
]

export interface QuizResult {
  undertone: Undertone
  /** True when the answers split three ways and we fall back to Neutral. */
  tie: boolean
}

/**
 * Votes are in question order (arm, jewellery, fabric). Only the arm question can say Olive, so a
 * plain majority could never produce it. Rule: a greenish / grey arm gives Olive unless the other
 * two answers both say Cool. Otherwise the majority wins, and a three-way split reads as Neutral
 * with the jawline swatch note.
 */
export function scoreUndertone(votes: Undertone[]): QuizResult {
  const [arm, ...rest] = votes
  if (arm === 'Olive' && !(rest.length === 2 && rest.every((v) => v === 'Cool'))) {
    return { undertone: 'Olive', tie: false }
  }
  const counts = new Map<Undertone, number>()
  for (const v of votes) counts.set(v, (counts.get(v) ?? 0) + 1)
  let best: Undertone = 'Neutral'
  let top = 0
  for (const [u, n] of counts) {
    if (n > top) {
      best = u
      top = n
    }
  }
  if (top === 1 && votes.length > 1) return { undertone: 'Neutral', tie: true }
  return { undertone: best, tie: false }
}

/** Shade-name letters and words to look for on a foundation. */
export const SHADE_HINTS: Record<Undertone, string> = {
  Warm: 'W · Golden · Yellow',
  Cool: 'C · Pink · Rosy',
  Neutral: 'N · Neutral',
  Olive: 'O · Olive · Green-gold',
}

export const TIE_NOTE = 'You sit between tones. Confirm with the jawline swatch test in natural light.'
