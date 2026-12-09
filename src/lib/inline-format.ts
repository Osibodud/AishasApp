/** A run of module text and how it is styled. */
export interface Run {
  text: string
  bold: boolean
  italic: boolean
  /** Set for a {{link:https://…}} button (opens in the reader's browser). */
  href?: string
}

// ***both***, **bold**, *italic*. Markers need text inside them; lone asterisks stay as typed.
const MARKS = /\*\*\*(?=\S)([\s\S]+?)\*\*\*|\*\*(?=\S)([\s\S]+?)\*\*|\*(?=[^\s*])([\s\S]+?)\*/g

const LINK = /\{\{link:https:\/\/[^\s}]+\}\}/
const LINK_SPLIT = /\{\{link:(https:\/\/[^\s}]+)\}\}/

/** Split module text written with **bold** and *italic* markers into styled runs. */
export function parseInline(src: string): Run[] {
  // {{link:https://example.com/}} becomes a small arrow button; only https links are accepted.
  if (LINK.test(src)) {
    return src.split(LINK_SPLIT).flatMap((part, i) =>
      i % 2 === 1
        ? [{ text: '', bold: false, italic: false, href: part }]
        : parseInline(part.trimEnd()),
    )
  }
  const runs: Run[] = []
  const plain = (text: string) => text && runs.push({ text, bold: false, italic: false })
  let last = 0
  for (const m of src.matchAll(MARKS)) {
    plain(src.slice(last, m.index))
    if (m[1] !== undefined) runs.push({ text: m[1], bold: true, italic: true })
    else if (m[2] !== undefined) runs.push({ text: m[2], bold: true, italic: false })
    else runs.push({ text: m[3] ?? '', bold: false, italic: true })
    last = m.index + m[0].length
  }
  plain(src.slice(last))
  return runs
}

/** A paragraph (its forced line breaks kept) or a list, as typed in a text box. */
export type Group =
  | { kind: 'p'; lines: string[] }
  | { kind: 'ol'; start: number; items: string[] }
  | { kind: 'ul' | 'dash'; items: string[] }

const NUMBERED = /^\s*(\d+)\.\s+(.*)$/
const DASHED = /^\s*[-–]\s+(.*)$/
const BULLETED = /^\s*[•*]\s+(.*)$/
// Lines that keep their own line: a line that is all **bold** (a mini heading) or a "— name" sign-off.
const OWN_LINE = /^\s*(\*\*[^*]+\*\*\s*:?|—\s.*)\s*$/

const tidy = (s: string) => s.replace(/\s+/g, ' ').trim()
const join = (a: string, b: string) => tidy(`${a} ${b}`)

/**
 * Turn typed text into paragraphs and lists. Lines starting "1. " make a numbered list, "- " a
 * dash list and "• " or "* " a bullet list. A blank line starts a new paragraph. A single line
 * break (as left by text pasted from a PDF) just flows on, so lines wrap evenly on any screen.
 */
export function parseLines(src: string): Group[] {
  const groups: Group[] = []
  let gap = true
  let lastOwn = false
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trimEnd()
    const last = groups[groups.length - 1]
    const n = NUMBERED.exec(line)
    const d = !n && DASHED.exec(line)
    const b = !n && !d && BULLETED.exec(line)
    const own = OWN_LINE.test(line)
    if (n) {
      const num = Number(n[1])
      // A numbered list carries on across blank lines while the numbers keep counting up.
      const follows = last?.kind === 'ol' && (!gap || num === last.start + last.items.length)
      if (follows) last.items.push(tidy(n[2] ?? ''))
      else groups.push({ kind: 'ol', start: num, items: [tidy(n[2] ?? '')] })
    } else if (d || b) {
      const kind = d ? 'dash' : 'ul'
      const text = tidy((d || b || [])[1] ?? '')
      if (last?.kind === kind && !gap) last.items.push(text)
      else groups.push({ kind, items: [text] })
    } else if (!line.trim()) {
      gap = true
      continue
    } else if (!gap && !own && last && last.kind !== 'p') {
      // The wrapped rest of a list item.
      last.items[last.items.length - 1] = join(last.items[last.items.length - 1] ?? '', line)
    } else if (!gap && last?.kind === 'p') {
      if (own || lastOwn) last.lines.push(tidy(line))
      else last.lines[last.lines.length - 1] = join(last.lines[last.lines.length - 1] ?? '', line)
    } else groups.push({ kind: 'p', lines: [tidy(line)] })
    gap = false
    lastOwn = own
  }
  return groups
}
