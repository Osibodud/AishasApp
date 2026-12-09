import type { QuizQuestion } from './quiz-types'
import type { BaseCheck } from '../types/profile'

/** Each answer's value is the line it adds to the Shade Notes table. Q1 = corrector, Q2 = setting kit, Q3 = blush. */
export const BASE_QUESTIONS: [QuizQuestion<string>, QuizQuestion<string>, QuizQuestion<string>] = [
  {
    prompt: "Do you have dark circles or hyperpigmentation that concealer alone doesn't cover?",
    options: [
      {
        label: 'Yes, on rich / tan-deep skin',
        value: 'Corrector: Medium Peach Concealer',
        swatch: { kind: 'colour', colours: ['#f7c8a6', '#e39a72'] },
      },
      {
        label: 'Yes, on very deep / espresso skin',
        value: 'Corrector: Deep Orange Concealer',
        swatch: { kind: 'colour', colours: ['#ee8c3c', '#c25a1c'] },
      },
      {
        label: 'No, concealer alone covers fine',
        value: 'Corrector: Not needed',
        swatch: { kind: 'art', art: 'corrector-none' },
      },
    ],
  },
  {
    prompt: 'How confident are you with setting and baking under your eyes?',
    options: [
      {
        label: 'Beginner: keep it simple & foolproof',
        value: 'Setting Kit: Pressed Powder + Fluffy Brush',
        swatch: { kind: 'art', art: 'compact' },
      },
      {
        label: 'Confident: I want the full brightened "beat"',
        value: 'Setting Kit: Pressed + Pink Brightening Powder + Puff',
        swatch: { kind: 'art', art: 'compact-pink' },
      },
    ],
  },
  {
    prompt: 'How do you want your blush to wear throughout the day?',
    options: [
      {
        label: 'Quick & simple: one easy layer',
        value: 'Blush: Cream/Liquid Blush (e.g. Huda Beauty Liquid/Cream Blush)',
        swatch: { kind: 'art', art: 'blush-cream' },
      },
      {
        label: "All-day pigment: Aisha's 2-layer method",
        value: 'Blush: Cream Blush + Powder Blush Duo (set the cream with a powder blush on top)',
        swatch: { kind: 'art', art: 'blush-duo' },
      },
    ],
  },
]

export const KIT_LABELS: Record<keyof BaseCheck, string> = {
  corrector: 'Corrector',
  setting: 'Setting kit',
  blush: 'Blush',
}
