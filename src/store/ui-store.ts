import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Minimal UI prefs only: persisting anything protected is forbidden (§4). */
interface UiState {
  isA2hsDismissed: boolean
  dismissA2hs: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({ isA2hsDismissed: false, dismissA2hs: () => set({ isA2hsDismissed: true }) }),
    { name: 'bfu-ui', partialize: (s) => ({ isA2hsDismissed: s.isA2hsDismissed }) },
  ),
)
