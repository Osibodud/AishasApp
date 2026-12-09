export interface ShadeNote {
  id: string
  brand: string
  product: string
  myShade: string
  notes: string
  /** Ticked once the shade is tested and confirmed as a match. */
  isMatched: boolean
  /** Set on rows the Module 3 quiz added, so a retake replaces them instead of adding more. */
  quizKey?: BaseKey
}

export type BaseKey = 'corrector' | 'setting' | 'blush'

/** The Module 3 quiz picks, one line per kit item, e.g. "Corrector: Medium Peach Concealer". */
export type BaseCheck = Record<BaseKey, string>

export type TickStore = 'checklist' | 'prep'
