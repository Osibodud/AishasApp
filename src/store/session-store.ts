import type { Session } from '@supabase/supabase-js'
import { create } from 'zustand'
import { compareSession } from '../lib/session'
import { getSupabase } from '../lib/supabase'
import { claimDevice, clearLocalToken, fetchRemoteToken, readLocalToken } from './device-session'
import { useGuideStore } from './guide-store'

/**
 * loading: reading the cached session (show splash, never flash the login card)
 * checking: signed in, verifying paid status + device
 * blocked: signed in but not a buyer
 * other-device: a newer login elsewhere took over this account
 * error: could not verify (offline / server), distinct from blocked so buyers are never told they didn't buy
 */
export type AuthStatus =
  'loading' | 'signed-out' | 'checking' | 'blocked' | 'other-device' | 'error' | 'ready'

interface SessionState {
  status: AuthStatus
  userId: string | null
  email: string | null
  /** Starts listening; returns the cleanup function. */
  start: () => () => void
  retry: () => Promise<void>
  /** Quiet re-check on focus / reconnect: no splash, offline keeps access (grace). */
  recheck: () => Promise<void>
  dismissOtherDevice: () => void
  signOut: () => Promise<void>
}

// Latest resolve wins: a slow check must not overwrite a newer sign-in/out.
let sequence = 0
let isRechecking = false
// Set just before an OTP verify so the resulting SIGNED_IN claims this device (newest login wins).
let isFreshLogin = false

export function markFreshLogin(isFresh = true): void {
  isFreshLogin = isFresh
}

function clearProtected() {
  useGuideStore.getState().clear()
  // The Face Card (quiz results, shade notes, ticks) stays on this device across sign-outs.
}

type DeviceOutcome = 'ok' | 'sign-out' | 'grace' | 'error'

async function checkDevice(userId: string, claim: boolean): Promise<DeviceOutcome> {
  if (claim) return (await claimDevice(userId)) ? 'ok' : 'error'
  const remote = await fetchRemoteToken(userId)
  // A failed fetch is treated as offline: this check is a deterrent, so it fails open.
  const outcome = compareSession(readLocalToken(), remote.ok ? remote.token : null, remote.ok)
  // Nobody has claimed yet (a session from before single-device existed): this device claims.
  if (outcome === 'ok' && remote.ok && remote.token === null) {
    return (await claimDevice(userId)) ? 'ok' : 'error'
  }
  return outcome
}

export const useSessionStore = create<SessionState>()((set, get) => {
  function kick() {
    clearProtected()
    clearLocalToken()
    set({ status: 'other-device', userId: null, email: null })
    void getSupabase().auth.signOut({ scope: 'local' })
  }

  async function resolve(session: Session | null) {
    const mine = ++sequence
    if (!session) {
      isFreshLogin = false
      clearProtected()
      clearLocalToken()
      set({ status: 'signed-out', userId: null, email: null })
      return
    }
    set({ status: 'checking', userId: session.user.id, email: session.user.email ?? null })
    try {
      // Paid status is re-checked on every sign-in and app start (a revoked buyer is locked out).
      const { data, error } = await getSupabase().rpc('is_paid')
      if (mine !== sequence) return
      if (error) return set({ status: 'error' })
      if (data !== true) {
        clearProtected()
        return set({ status: 'blocked' })
      }
      const claim = isFreshLogin
      const device = await checkDevice(session.user.id, claim)
      if (mine !== sequence) return
      if (claim && device !== 'error') isFreshLogin = false
      if (device === 'sign-out') kick()
      else set({ status: device === 'error' ? 'error' : 'ready' })
    } catch {
      if (mine === sequence) set({ status: 'error' })
    }
  }

  return {
    status: 'loading',
    userId: null,
    email: null,
    start: () => {
      let supabase
      try {
        supabase = getSupabase()
      } catch {
        set({ status: 'error' })
        return () => {}
      }
      void supabase.auth.getSession().then(({ data }) => resolve(data.session))
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
          if (get().status === 'other-device') return // keep the explanation screen
          void resolve(null)
        } else if (event === 'SIGNED_IN') {
          // Supabase can re-fire SIGNED_IN on tab focus; ignore it for the user we already handled.
          const { status, userId } = get()
          if (session?.user.id === userId && (status === 'ready' || status === 'checking')) return
          // Never await Supabase calls inside this callback: defer to the next tick.
          setTimeout(() => void resolve(session), 0)
        }
      })
      const onWake = () => {
        if (document.visibilityState === 'visible') void get().recheck()
      }
      document.addEventListener('visibilitychange', onWake)
      window.addEventListener('online', onWake)
      return () => {
        data.subscription.unsubscribe()
        document.removeEventListener('visibilitychange', onWake)
        window.removeEventListener('online', onWake)
      }
    },
    retry: async () => {
      const { data } = await getSupabase().auth.getSession()
      await resolve(data.session)
    },
    recheck: async () => {
      if (get().status !== 'ready' || isRechecking) return
      isRechecking = true
      try {
        const { data } = await getSupabase().auth.getSession()
        if (!data.session) return
        const paid = await getSupabase().rpc('is_paid')
        if (paid.error || get().status !== 'ready') return // offline or transient: keep access
        if (paid.data !== true) {
          clearProtected()
          return set({ status: 'blocked' })
        }
        const device = await checkDevice(data.session.user.id, false)
        if (device === 'sign-out' && get().status === 'ready') kick()
      } catch {
        // network trouble during a quiet re-check is grace, not an error screen
      } finally {
        isRechecking = false
      }
    },
    dismissOtherDevice: () => set({ status: 'signed-out' }),
    signOut: async () => {
      isFreshLogin = false
      clearProtected()
      clearLocalToken()
      set({ status: 'signed-out', userId: null, email: null })
      await getSupabase().auth.signOut({ scope: 'local' })
    },
  }
})
