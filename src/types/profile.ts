export interface ShadeNote {
  id: string
  brand: string
  product: string
  myShade: string
  notes: string
  /** Ticked once the shade is tested and confirmed as a match. */
  isMatched: boolean
}

export type TickStore = 'checklist' | 'prep'
