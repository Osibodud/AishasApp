import { create } from 'zustand'
import { newId } from '../lib/ids'
import type { FaceShape, SkinType, Undertone } from '../types/enums'
import type { ShadeNote, TickStore } from '../types/profile'

/** In-memory only until Phase 3: profile is server-truth, never persisted locally (§4). */
interface ProfileState {
  undertone: Undertone | null
  skinType: SkinType | null
  isSensitive: boolean
  isAcneProne: boolean
  faceShape: FaceShape | null
  shadeNotes: ShadeNote[]
  checklistState: Record<string, boolean>
  prepRoutineState: Record<string, boolean>
  setUndertone: (value: Undertone) => void
  setSkin: (skinType: SkinType, isSensitive: boolean, isAcneProne: boolean) => void
  setFaceShape: (value: FaceShape) => void
  addShadeNote: () => void
  /** Starts an empty table with one row per layer name. Does nothing once rows exist. */
  seedShadeNotes: (layers: string[]) => void
  updateShadeNote: (id: string, patch: Partial<Omit<ShadeNote, 'id'>>) => void
  removeShadeNote: (id: string) => void
  toggleTick: (store: TickStore, id: string) => void
  /** Called on sign-out: nothing protected survives logout (§7.5). */
  reset: () => void
}

const INITIAL = {
  undertone: null,
  skinType: null,
  isSensitive: false,
  isAcneProne: false,
  faceShape: null,
  shadeNotes: [],
  checklistState: {},
  prepRoutineState: {},
} satisfies Partial<ProfileState>

export const useProfileStore = create<ProfileState>()((set) => ({
  ...INITIAL,
  reset: () => set(INITIAL),
  setUndertone: (undertone) => set({ undertone }),
  setSkin: (skinType, isSensitive, isAcneProne) => set({ skinType, isSensitive, isAcneProne }),
  setFaceShape: (faceShape) => set({ faceShape }),
  addShadeNote: () =>
    set((s) => ({
      shadeNotes: [
        ...s.shadeNotes,
        { id: newId(), brand: '', product: '', myShade: '', notes: '', isMatched: false },
      ],
    })),
  seedShadeNotes: (layers) =>
    set((s) =>
      s.shadeNotes.length > 0
        ? s
        : {
            shadeNotes: layers.map((product) => ({
              id: newId(),
              brand: '',
              product,
              myShade: '',
              notes: '',
              isMatched: false,
            })),
          },
    ),
  updateShadeNote: (id, patch) =>
    set((s) => ({ shadeNotes: s.shadeNotes.map((n) => (n.id === id ? { ...n, ...patch } : n)) })),
  removeShadeNote: (id) => set((s) => ({ shadeNotes: s.shadeNotes.filter((n) => n.id !== id) })),
  toggleTick: (store, id) =>
    set((s) => {
      const key = store === 'prep' ? 'prepRoutineState' : 'checklistState'
      return { [key]: { ...s[key], [id]: !s[key][id] } }
    }),
}))
