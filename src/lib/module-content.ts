/*
  Checks module content before the dev editor saves it to src/content/new-modules.ts.
  Self-contained (no imports) so the dev-server plugin can use it too.
  Anything that is not exactly the shape the app understands is refused.
*/

export type Jewellery = 'Gold' | 'Silver' | 'Both'

export interface UndertoneItem {
  name: string
  description: string
  jewellery: Jewellery
  colours: string[]
  spot: string[]
  /** "Usually suits": the line under the jewellery label, e.g. "Shades marked W, G or golden". */
  suitsNote: string
  /** "What can go wrong": one short line each. */
  risks: string[]
}

export type CheckedBlock =
  | { type: 'p' | 'h2' | 'tip'; text: string }
  | { type: 'infographic' | 'video'; caption: string }
  | { type: 'ul' | 'dash' | 'ol'; items: string[] }
  | { type: 'undertones'; items: UndertoneItem[] }
  | { type: 'undertone-quiz' }
  | { type: 'skin-quiz' }
  | { type: 'base-quiz' }
  | { type: 'prep-zones' }
  | { type: 'placement-zones' }
  | { type: 'compare'; id: 'ashy' | 'two-toned' }
  | { type: 'checklist'; items: string[] }

export interface CheckedModule {
  title: string
  subtitle: string
  blocks: CheckedBlock[]
}

const str = (v: unknown, max = 20000): v is string => typeof v === 'string' && v.length <= max
const strs = (v: unknown, maxItems: number, maxLen: number): v is string[] =>
  Array.isArray(v) && v.length <= maxItems && v.every((x) => str(x, maxLen))
const HEX = /^#[0-9a-f]{6}$/i
const hexes = (v: unknown, min: number, max: number): v is string[] =>
  Array.isArray(v) &&
  v.length >= min &&
  v.length <= max &&
  v.every((x) => typeof x === 'string' && HEX.test(x))

function undertone(v: unknown): UndertoneItem | null {
  if (!v || typeof v !== 'object') return null
  const { name, description, jewellery, colours, spot, suitsNote, risks } = v as Record<
    string,
    unknown
  >
  if (!str(name, 60) || !str(description, 400)) return null
  if (jewellery !== 'Gold' && jewellery !== 'Silver' && jewellery !== 'Both') return null
  if (!hexes(colours, 1, 8) || !strs(spot, 20, 300)) return null
  // Older saves had suits colour chips; that field is simply ignored now.
  const note = suitsNote === undefined ? '' : suitsNote
  const risky = risks === undefined ? [] : risks
  if (!str(note, 160) || !strs(risky, 12, 200)) return null
  return {
    name,
    description,
    jewellery,
    colours: colours.map((c) => c.toLowerCase()),
    spot: [...spot],
    suitsNote: note,
    risks: [...risky],
  }
}

function block(b: unknown): CheckedBlock | null {
  if (!b || typeof b !== 'object') return null
  const { type, text, caption, items, id } = b as Record<string, unknown>
  if (type === 'compare' && (id === 'ashy' || id === 'two-toned')) return { type, id }
  if (type === 'checklist' && strs(items, 100, 500)) return { type, items: [...items] }
  if ((type === 'p' || type === 'h2' || type === 'tip') && str(text)) return { type, text }
  if ((type === 'infographic' || type === 'video') && str(caption, 500)) return { type, caption }
  if ((type === 'ul' || type === 'dash' || type === 'ol') && strs(items, 200, 5000))
    return { type, items: [...items] }
  if (type === 'undertone-quiz' || type === 'skin-quiz' || type === 'base-quiz' || type === 'prep-zones' || type === 'placement-zones')
    return { type }
  if (type === 'undertones' && Array.isArray(items) && items.length >= 1 && items.length <= 8) {
    const clean = items.map(undertone)
    return clean.every((x) => x) ? { type, items: clean as UndertoneItem[] } : null
  }
  return null
}

/** The modules, cleaned down to known fields, or null if anything is off. */
export function validateModules(data: unknown): CheckedModule[] | null {
  if (!Array.isArray(data) || data.length < 1 || data.length > 100) return null
  const out: CheckedModule[] = []
  for (const m of data) {
    if (!m || typeof m !== 'object') return null
    const { title, subtitle, blocks } = m as Record<string, unknown>
    if (!str(title, 200) || !str(subtitle, 300) || !Array.isArray(blocks) || blocks.length > 500)
      return null
    const clean = blocks.map(block)
    if (!clean.every((x) => x)) return null
    out.push({ title, subtitle, blocks: clean as CheckedBlock[] })
  }
  return out
}
