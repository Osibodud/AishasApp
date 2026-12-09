/*
  The guides shown as a stack of cards on the New tab. The first guide listed sits at the front
  of the stack. A guide with `modules: true` opens to the modules in new-modules.ts; the others
  show "Coming soon" until they have modules of their own.
*/

export interface Guide {
  id: string
  title: string
  subtitle: string
  /** Shown under the title on the front and opened card; leave empty for none. */
  /** Card colour: the main guide is pink, upcoming ones are brown. */
  tone: 'pink' | 'brown'
  modules: boolean
}

export const GUIDES: Guide[] = [
  {
    id: 'placement',
    title: 'The Makeup Placement and shade Match guide',
    subtitle: 'Your undertone, your shade match and where everything goes.',
    tone: 'pink',
    modules: true,
  },
  {
    id: 'tba-1',
    title: 'To be announced 1',
    subtitle: 'Placeholder: a new guide from Aisha will land here soon.',
    tone: 'brown',
    modules: false,
  },
  {
    id: 'tba-2',
    title: 'To be announced 2',
    subtitle: 'Placeholder: a new guide from Aisha will land here soon.',
    tone: 'brown',
    modules: false,
  },
  {
    id: 'tba-3',
    title: 'To be announced 3',
    subtitle: 'Placeholder: a new guide from Aisha will land here soon.',
    tone: 'brown',
    modules: false,
  },
]
