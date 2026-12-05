import type { FaceShape, SkinType, Undertone } from '../types/enums'

/** Answers with the highest count, in first-seen order (that order is the deterministic tie-break). */
function leaders<T extends string>(answers: readonly T[]): T[] {
  const counts = new Map<T, number>()
  for (const a of answers) counts.set(a, (counts.get(a) ?? 0) + 1)
  const max = Math.max(...counts.values())
  return [...counts].filter(([, n]) => n === max).map(([a]) => a)
}

export interface UndertoneResult {
  result: Undertone
  needsSwatchTest: boolean
}

/** Single winner wins; any tie is Neutral plus a prompt to confirm with the swatch test. */
export function scoreUndertone(answers: readonly Undertone[]): UndertoneResult | null {
  if (answers.length === 0) return null
  const top = leaders(answers)
  const [only] = top
  if (top.length === 1 && only) return { result: only, needsSwatchTest: false }
  return { result: 'Neutral', needsSwatchTest: true }
}

export interface SkinFlags {
  isSensitive: boolean
  isAcneProne: boolean
}
export interface SkinResult extends SkinFlags {
  skinType: SkinType
}

/** Flags are independent of the type. A tie means mixed signals, which is Combination. */
export function scoreSkinType(answers: readonly SkinType[], flags: SkinFlags): SkinResult | null {
  if (answers.length === 0) return null
  const top = leaders(answers)
  const [only] = top
  const skinType: SkinType = top.length === 1 && only ? only : 'Combination'
  return { skinType, isSensitive: flags.isSensitive, isAcneProne: flags.isAcneProne }
}

export interface FaceShapeResult {
  result: FaceShape
  /** Other shapes that tied with the result. */
  alsoClose: FaceShape[]
  needsMirrorCheck: boolean
}

/** Tie goes to the tied shape answered first; the rest are reported so the UI can suggest a mirror check. */
export function scoreFaceShape(answers: readonly FaceShape[]): FaceShapeResult | null {
  const [first, ...rest] = leaders(answers)
  if (!first) return null
  return { result: first, alsoClose: rest, needsMirrorCheck: rest.length > 0 }
}
