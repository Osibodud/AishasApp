import type { Session } from '@supabase/supabase-js'
import { create } from 'zustand'
import { getSupabase } from '../lib/supabase'
import { useGuideStore } from './guide-store'
import { useProfileStore } from './profile-store'

/**
 * loading: reading the cached session (show splash, never flash the login card)
 * checking: signed in, verifying paid status
 * blocked: signed in but not a buyer
 * error: could not verify (offline / server), distinct from blocked so buyers are never told they didn't buy
 */
export type AuthStatus = 'loading' | 'signed-out' | 'checking' | 'blocked' | 'error' | 'ready'

interface SessionState {
  status: AuthStatus
  userId: string | null
  /** Starts listening; returns the cleanup function. */
  start: () => () => void
  retry: () => Promise<void>
  signOut: () => Promise<void>
}

// Latest resolve wins: a slow paid-check must not overwrite a newer sign-in/out.
let sequence = 0

function clearProtected() {
  useGuideStore.getState().clear()
  useProfileStore.getState().reset()
}

export const useSessionStore = create<SessionState>()((set, get) => {
  async function resolve(session: Session | null) {
    const mine = ++sequence
    if (!session) {
      clearProtected()
      set({ status: 'signed-out', userId: null })
      return
    }
    set({ status: 'checking', userId: session.user.id })
    // Paid status is re-checked on every sign-in and app start, so refunds revoke access.
    const { data, error } = await getSupabase().rpc('is_paid')
    if (mine !== sequence) return
    if (error) set({ status: 'error' })
    else if (data === true) set({ status: 'ready' })
    else {
      clearProtected()
      set({ status: 'blocked' })
    }
  }

  return {
    status: 'loading',
    userId: null,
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
          void resolve(null)
        } else if (event === 'SIGNED_IN') {
          // Supabase can re-fire SIGNED_IN on tab focus; ignore it for the user we already handled.
          const { status, userId } = get()
          if (session?.user.id === userId && (status === 'ready' || status === 'checking')) return
          // Never await Supabase calls inside this callback: defer to the next tick.
          setTimeout(() => void resolve(session), 0)
        }
      })
      return () => data.subscription.unsubscribe()
    },
    retry: async () => {
      const { data } = await getSupabase().auth.getSession()
      await resolve(data.session)
    },
    signOut: async () => {
      clearProtected()
      set({ status: 'signed-out', userId: null })
      await getSupabase().auth.signOut({ scope: 'local' })
    },
  }
})
