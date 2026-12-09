/*
  Notes-app style lists for the dev module editor's text boxes (scripts/module-editor).
  Only the editor imports this; the app itself never does, so it stays out of builds.
*/

/** The edited text and where the caret goes, or null to let the key do its usual thing. */
export type Edit = { value: string; caret: number } | null

const MARKER = /^(\s*)(?:(\d+)\.|([-–•*]))\s/

const lineStart = (v: string, at: number) => v.lastIndexOf('\n', at - 1) + 1
const lineEnd = (v: string, at: number) => {
  const i = v.indexOf('\n', at)
  return i < 0 ? v.length : i
}

/** Number every run of "N. " lines 1, 2, 3… onwards from the run's first number. */
export function renumber(v: string): string {
  let next: number | null = null
  return v
    .split('\n')
    .map((line) => {
      const m = /^(\s*)(\d+)\.(\s.*)$/.exec(line)
      if (!m) {
        next = null
        return line
      }
      if (next === null) next = Number(m[2])
      return `${m[1]}${next++}.${m[3]}`
    })
    .join('\n')
}

/** Enter on a list line continues the list; Enter on an empty list line ends it. */
export function onEnter(v: string, start: number, end: number): Edit {
  const ls = lineStart(v, start)
  const line = v.slice(ls, lineEnd(v, start))
  const m = MARKER.exec(line)
  if (!m || start - ls < m[0].length) return null
  if (!line.slice(m[0].length).trim()) {
    // Just a marker: take it off and stop the list.
    const le = ls + line.length
    return { value: v.slice(0, ls) + v.slice(le), caret: ls }
  }
  const marker = m[2] ? `${m[1]}${Number(m[2]) + 1}. ` : `${m[1]}${m[3]} `
  const value = renumber(v.slice(0, start) + '\n' + marker + v.slice(end))
  return { value, caret: start + 1 + marker.length }
}

/** Backspace straight after a list marker removes the whole marker. */
export function onBackspace(v: string, start: number, end: number): Edit {
  if (start !== end) return null
  const ls = lineStart(v, start)
  const m = MARKER.exec(v.slice(ls, lineEnd(v, start)))
  if (!m || start - ls !== m[0].length) return null
  return { value: renumber(v.slice(0, ls) + v.slice(start)), caret: ls }
}
