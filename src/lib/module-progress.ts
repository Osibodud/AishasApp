/*
  How far the reader has got through each module, kept on this device only (localStorage).
  A module's progress is the furthest point they have scrolled to (0 to 1). Reaching the end,
  or tapping its Next button, marks it finished. If storage is unavailable, everything simply
  reads as not started.
*/

const KEY = 'bb-module-progress'
const DONE_AT = 0.95

export type ModuleState = 'done' | 'now' | 'next'

function readAll(): Record<string, number> {
  try {
    const raw = localStorage.getItem(KEY)
    const data: unknown = raw ? JSON.parse(raw) : {}
    if (!data || typeof data !== 'object') return {}
    const out: Record<string, number> = {}
    for (const [k, v] of Object.entries(data)) {
      if (typeof v === 'number' && Number.isFinite(v)) out[k] = Math.min(1, Math.max(0, v))
    }
    return out
  } catch {
    return {}
  }
}

function writeAll(data: Record<string, number>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // Private mode or full storage: progress just isn't remembered.
  }
}

/** Progress through one module, 0 to 1. */
export function moduleProgress(id: string): number {
  return readAll()[id] ?? 0
}

/** Record how far the reader got; progress only ever goes up. */
export function recordProgress(id: string, fraction: number) {
  const all = readAll()
  const next = fraction >= DONE_AT ? 1 : Math.round(fraction * 100) / 100
  if (next <= (all[id] ?? 0)) return
  all[id] = next
  writeAll(all)
}

export function markFinished(id: string) {
  recordProgress(id, 1)
}

export function moduleState(progress: number): ModuleState {
  if (progress >= 1) return 'done'
  if (progress > 0.02) return 'now'
  return 'next'
}
