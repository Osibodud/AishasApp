import type { SkinType } from '../types/enums'
import type { QuizQuestion } from './quiz-types'

/** Q1 value = skin type, Q2 value = is sensitive, Q3 value = is acne-prone. */
export const SKIN_QUESTIONS: [
  QuizQuestion<SkinType>,
  QuizQuestion<boolean>,
  QuizQuestion<boolean>,
] = [
  {
    prompt:
      'The 1-hour bare face test: after washing your face and leaving it bare for about an hour, how does it feel and look?',
    options: [
      { label: 'Tight, dry or flaky all over', value: 'Dry', swatch: { kind: 'art', art: 'skin-dry' } },
      { label: 'Shiny all over', value: 'Oily', swatch: { kind: 'art', art: 'skin-oily' } },
      { label: 'Oily nose or T-zone, the rest normal or dry', value: 'Combination', swatch: { kind: 'art', art: 'skin-combo' } },
      { label: 'No tightness, dryness or shine', value: 'Normal', swatch: { kind: 'art', art: 'skin-normal' } },
    ],
  },
  {
    prompt: 'Does your skin easily sting, redden, or feel irritated when you try new products?',
    options: [
      { label: 'Yes, it gets red or irritated easily', value: true, swatch: { kind: 'art', art: 'react-yes' } },
      { label: 'No, my skin is pretty resilient', value: false, swatch: { kind: 'art', art: 'react-no' } },
    ],
  },
  {
    prompt:
      'Do you struggle with breakouts or clogged pores when you use heavy makeup or skincare?',
    options: [
      { label: 'Yes, I break out easily or get clogged pores', value: true, swatch: { kind: 'art', art: 'acne-yes' } },
      {
        label: "No, my skin doesn't usually break out from products",
        value: false,
        swatch: { kind: 'art', art: 'acne-no' },
      },
    ],
  },
]

/** DRAFT wording: swap for the formulas table in Module 2 once it is written. */
export const FORMULA_HINTS: Record<SkinType, string> = {
  Dry: 'Hydrating, creamy or satin-finish formulas',
  Oily: 'Oil-free, matte or soft-matte formulas',
  Combination: 'Balanced, natural-finish formulas',
  Normal: 'Most formulas work, so choose by finish',
}

export const SENSITIVE_HINT = 'Fragrance-free formulas, and patch test first'
export const ACNE_HINT = 'Non-comedogenic formulas that will not clog pores'
