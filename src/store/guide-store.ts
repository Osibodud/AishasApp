import { create } from 'zustand'
import { getSupabase } from '../lib/supabase'
import { parseModules, type GuideModule } from '../lib/validation'

type GuideStatus = 'idle' | 'loading' | 'ready' | 'error'

interface GuideState {
  modules: GuideModule[] | null
  status: GuideStatus
  load: () => Promise<void>
  clear: () => void
}

// Bumped by clear() so a fetch that finishes after sign-out cannot repopulate the store.
let generation = 0

/** Guide content exists only here, in memory, and only after the session is verified as paid. */
export const useGuideStore = create<GuideState>()((set, get) => ({
  modules: null,
  status: 'idle',
  load: async () => {
    if (get().status === 'loading' || get().status === 'ready') return
    const mine = generation
    set({ status: 'loading' })
    const { data, error } = await getSupabase()
      .from('guide_modules')
      .select('slug,title,sort_order,body')
      .order('sort_order')
    if (mine !== generation) return
    if (error) set({ status: 'error' })
    else set({ modules: parseModules(data), status: 'ready' })
  },
  clear: () => {
    generation += 1
    set({ modules: null, status: 'idle' })
  },
}))
