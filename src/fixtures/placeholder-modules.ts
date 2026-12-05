/**
 * DEV FIXTURES: placeholder text only. Real guide content lives in Supabase (Phase 3).
 * Typed `unknown` on purpose: it goes through the same zod validation as server data.
 */
const TBD = '[To add]'

const question = (n: number, values: string[]) => ({
  prompt: `Placeholder question ${n}`,
  options: values.map((value) => ({ label: `Placeholder option (${value})`, value })),
})

const UNDERTONE = ['Warm', 'Cool', 'Neutral', 'Olive']
const SKIN = ['Dry', 'Oily', 'Combination', 'Normal']
const FACE = ['Round', 'Square', 'Heart', 'Oval', 'Long', 'Diamond']

const prepItems = [1, 2, 3, 4].map((n) => ({
  id: `prep-${n}`,
  label: `Placeholder prep step ${n}`,
}))
const checklistItems = Array.from({ length: 10 }, (_, i) => ({
  id: `check-${i + 1}`,
  label: `Placeholder checklist item ${i + 1}`,
}))

const steps = [1, 2, 3].map((n) => ({ title: `Step ${n}`, body: TBD }))

export const PLACEHOLDER_MODULES: unknown[] = [
  {
    slug: 'module-1',
    title: 'Module 1: Placeholder',
    sort_order: 1,
    body: [
      { type: 'text', title: 'Welcome', body: TBD },
      { type: 'video', key: 'welcome_intro' },
      {
        type: 'quiz',
        kind: 'undertone',
        title: 'Undertone quiz',
        questions: [1, 2, 3].map((n) => question(n, UNDERTONE)),
      },
      { type: 'text', body: TBD },
    ],
  },
  {
    slug: 'module-2',
    title: 'Module 2: Placeholder',
    sort_order: 2,
    body: [
      {
        type: 'quiz',
        kind: 'skinType',
        title: 'Skin type quiz',
        questions: [1, 2, 3, 4].map((n) => question(n, SKIN)),
      },
      { type: 'checklist', store: 'prep', title: 'Build your prep', items: prepItems },
      {
        type: 'slider',
        title: 'Wrong vs right',
        wrongLabel: 'Wrong',
        rightLabel: 'Right',
        wrongText: TBD,
        rightText: TBD,
      },
    ],
  },
  {
    slug: 'module-3',
    title: 'Module 3: Placeholder',
    sort_order: 3,
    body: [
      {
        type: 'quiz',
        kind: 'faceShape',
        title: 'Face shape finder',
        questions: [1, 2, 3].map((n) => question(n, FACE)),
      },
      {
        type: 'faceMap',
        zones: [
          { id: 'forehead', label: 'Forehead', note: TBD },
          { id: 'under-eye', label: 'Under-eye', note: TBD },
          { id: 'cheeks', label: 'Cheeks', note: TBD },
          { id: 'nose', label: 'Nose', note: TBD },
          { id: 'jaw', label: 'Jawline', note: TBD },
          { id: 'chin', label: 'Chin', note: TBD },
        ],
      },
      { type: 'steps', title: 'Setting steps', steps },
    ],
  },
  {
    slug: 'module-4',
    title: 'Module 4: Placeholder',
    sort_order: 4,
    body: [
      { type: 'text', body: TBD },
      { type: 'checklist', store: 'checklist', title: 'My checklist', items: checklistItems },
      { type: 'shadeNotes', title: 'My shade notes' },
    ],
  },
  {
    slug: 'bonus',
    title: 'Bonus: Placeholder',
    sort_order: 5,
    body: [{ type: 'text', body: TBD }],
  },
]
