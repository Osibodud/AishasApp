/** Remembers where the user was in the New tab, so coming back lands exactly there. */
const PATH_KEY = 'bb-new-path'
const scrollKey = (id: string) => `bb-new-scroll:${id}`

function read(key: string): string | null {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, value)
  } catch {
    // Storage can be unavailable; the tab then simply opens at the list.
  }
}

/** The last page the user was on inside the New tab. */
export function lastNewPath(): string {
  const path = read(PATH_KEY)
  return path && /^\/new(\/\d+)?$/.test(path) ? path : '/new'
}

export function saveNewPath(path: string) {
  write(PATH_KEY, path)
}

export function savedScroll(id: string): number {
  const n = Number(read(scrollKey(id)))
  return Number.isFinite(n) && n > 0 ? n : 0
}

export function saveScroll(id: string, top: number) {
  write(scrollKey(id), String(Math.round(top)))
}

export function forgetScroll(id: string) {
  write(scrollKey(id), null)
}
