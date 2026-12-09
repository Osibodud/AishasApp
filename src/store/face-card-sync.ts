import { useEffect } from 'react'
import { getSupabase } from '../lib/supabase'
import { useProfileStore } from './profile-store'
import { useSessionStore } from './session-store'

/*
  Keeps the Face Card (quiz results, shade notes, checklist ticks) on Supabase, so it follows
  the account to any device. The copy in this browser stays as a fast cache.

  - On sign-in: if this browser's card belongs to a different account it is replaced; then the
    newer of the two copies wins. An empty copy never overwrites a filled one.
  - After any change: saved about 1.5 seconds later.
  Needs db/face-card.sql to have been run in Supabase. If it has not, nothing breaks; the card
  just stays on this device.
*/

const OWNER_KEY = 'bb-face-card-owner'
const STAMP_KEY = 'bb-face-card-stamp'

const read = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* storage blocked: sync still works for this visit */
  }
}

function snapshot() {
  const s = useProfileStore.getState()
  return {
    undertone: s.undertone,
    skinType: s.skinType,
    isSensitive: s.isSensitive,
    isAcneProne: s.isAcneProne,
    baseCheck: s.baseCheck,
    shadeNotes: s.shadeNotes,
    checklistState: s.checklistState,
  }
}
type Snap = ReturnType<typeof snapshot>

const isEmpty = (c: Snap) =>
  !c.undertone &&
  !c.skinType &&
  !c.baseCheck &&
  c.shadeNotes.every((n) => !n.myShade && !n.notes && !n.brand && !n.isMatched && !n.quizKey) &&
  Object.values(c.checklistState).every((v) => !v)

function isCard(v: unknown): v is Snap & { updatedAt: number } {
  return !!v && typeof v === 'object' && typeof (v as { updatedAt?: unknown }).updatedAt === 'number'
}

async function sync(userId: string): Promise<() => void> {
  const sb = getSupabase()
  const owner = read(OWNER_KEY)
  if (owner && owner !== userId) {
    // A different account used this browser last: never show or upload their card.
    useProfileStore.getState().reset()
    write(STAMP_KEY, '0')
  }
  write(OWNER_KEY, userId)

  let applying = true
  let last = JSON.stringify(snapshot())
  const stamp = () => Number(read(STAMP_KEY) ?? 0) || 0

  const { data, error } = await sb.rpc('get_face_card')
  if (error) return () => {} // not set up (or offline): keep working locally
  const remote = isCard(data) ? data : null
  const local = snapshot()
  if (remote && (isEmpty(local) || remote.updatedAt > stamp())) {
    useProfileStore.setState({
      undertone: remote.undertone ?? null,
      skinType: remote.skinType ?? null,
      isSensitive: !!remote.isSensitive,
      isAcneProne: !!remote.isAcneProne,
      baseCheck: remote.baseCheck ?? null,
      shadeNotes: Array.isArray(remote.shadeNotes) ? remote.shadeNotes : [],
      checklistState: remote.checklistState ?? {},
    })
    write(STAMP_KEY, String(remote.updatedAt))
    last = JSON.stringify(snapshot())
  } else if (!isEmpty(local)) {
    void push()
  }
  applying = false

  let timer: ReturnType<typeof setTimeout> | undefined
  async function push() {
    const now = Date.now()
    const card = { ...snapshot(), updatedAt: now }
    const { error: e } = await sb.rpc('save_face_card', { card })
    if (!e) write(STAMP_KEY, String(now))
  }
  const unsub = useProfileStore.subscribe(() => {
    if (applying) return
    const now = JSON.stringify(snapshot())
    if (now === last) return
    last = now
    write(STAMP_KEY, String(Date.now()))
    clearTimeout(timer)
    timer = setTimeout(() => void push(), 1500)
  })
  return () => {
    unsub()
    clearTimeout(timer)
  }
}

/** Mount once inside the signed-in app. */
export function useFaceCardSync() {
  const userId = useSessionStore((s) => s.userId)
  useEffect(() => {
    if (!userId) return
    let stop: (() => void) | undefined
    let cancelled = false
    void sync(userId).then((s) => {
      if (cancelled) s()
      else stop = s
    })
    return () => {
      cancelled = true
      stop?.()
    }
  }, [userId])
}
