import type { QuizArt } from '../components/quiz-art'

/** The small visual cue drawn beside an answer pill. */
export type QuizSwatch =
  | { kind: 'colour'; colours: [string, string] }
  | { kind: 'metal'; metal: 'gold' | 'silver' | 'both' }
  | { kind: 'fabric'; fabric: 'white' | 'cream' | 'both' }
  | { kind: 'art'; art: QuizArt }

export interface QuizOption<T> {
  label: string
  /** What picking this answer means; the quiz's own scoring reads it. */
  value: T
  swatch?: QuizSwatch
}

export interface QuizQuestion<T = unknown> {
  prompt: string
  options: QuizOption<T>[]
}
