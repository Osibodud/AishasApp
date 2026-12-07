import { useGuideStore } from '../../store/guide-store'

/** Loaded modules, or a status element to render in their place while loading / on failure. */
export function useModules() {
  const modules = useGuideStore((s) => s.modules)
  const status = useGuideStore((s) => s.status)
  if (modules) return { modules, fallback: null }
  const fallback =
    status === 'error' ? (
      <main>
        <p role="alert">We couldn’t load the guide. Check your connection.</p>
        <button type="button" onClick={() => void useGuideStore.getState().load()}>
          Try again
        </button>
      </main>
    ) : (
      <main>
        <p role="status">Loading…</p>
      </main>
    )
  return { modules: null, fallback }
}
