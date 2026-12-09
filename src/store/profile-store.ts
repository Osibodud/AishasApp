import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { newId } from '../lib/ids'
import type { FaceShape, SkinType, Undertone } from '../types/enums'
import type { BaseCheck, BaseKey, ShadeNote, TickStore } from '../types/profile'

/**
 * In-memory, except the quiz results (undertone, skin type and flags, base kit) and shade notes, are kept on this device so the Beauty ID
 * card survives a reload until Phase 3 moves the profile to the server. Cleared by reset().
 */
interface ProfileState {
  undertone: Undertone | null
  skinType: SkinType | null
  isSensitive: boolean
  isAcneProne: boolean
  faceShape: FaceShape | null
  shadeNotes: ShadeNote[]
  /** Module 3 quiz picks (null until taken). */
  baseCheck: BaseCheck | null
  checklistState: Record<string, boolean>
  prepRoutineState: Record<string, boolean>
  setUndertone: (value: Undertone) => void
  setSkin: (skinType: SkinType, isSensitive: boolean, isAcneProne: boolean) => void
  setFaceShape: (value: FaceShape) => void
  addShadeNote: () => void
  /** Saves the Module 3 quiz and adds (or, on a retake, replaces) its rows in the shade notes. */
  setBaseCheck: (picks: BaseCheck) => void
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
  baseCheck: null,
  checklistState: {},
  prepRoutineState: {},
} satisfies Partial<ProfileState>

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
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
      s.shadeNotes.some((n) => !n.quizKey)
        ? s
        : {
            shadeNotes: [
              ...layers.map((product) => ({
                id: newId(),
                brand: '',
                product,
                myShade: '',
                notes: '',
                isMatched: false,
              })),
              ...s.shadeNotes,
            ],
          },
    ),
  setBaseCheck: (picks) =>
    set((s) => {
      let notes = s.shadeNotes
      for (const key of Object.keys(picks) as BaseKey[]) {
        const product = picks[key]
        notes = notes.some((n) => n.quizKey === key)
          ? notes.map((n) => (n.quizKey === key ? { ...n, product } : n))
          : [
              ...notes,
              { id: newId(), brand: '', product, myShade: '', notes: '', isMatched: false, quizKey: key },
            ]
      }
      return { baseCheck: picks, shadeNotes: notes }
    }),
  updateShadeNote: (id, patch) =>
    set((s) => ({ shadeNotes: s.shadeNotes.map((n) => (n.id === id ? { ...n, ...patch } : n)) })),
  removeShadeNote: (id) =>
    set((s) => ({
      shadeNotes: s.shadeNotes.filter((n) => n.id !== id),
      // Deleting a row the quiz added means the quiz is no longer fully "saved".
      baseCheck: s.shadeNotes.some((n) => n.id === id && n.quizKey) ? null : s.baseCheck,
    })),
  toggleTick: (store, id) =>
    set((s) => {
      const key = store === 'prep' ? 'prepRoutineState' : 'checklistState'
      return { [key]: { ...s[key], [id]: !s[key][id] } }
    }),
}),
    {
      name: 'beauty-id',
      version: 1,
      partialize: (s) => ({
        undertone: s.undertone,
        skinType: s.skinType,
        isSensitive: s.isSensitive,
        isAcneProne: s.isAcneProne,
        baseCheck: s.baseCheck,
        shadeNotes: s.shadeNotes,
        checklistState: s.checklistState,
      }),
    },
  ),
)
