import { useEffect, useState } from 'react'

/**
 * Dev only (never in the built app): when the dev server pushes a change, show a small
 * "updated" pill with a Refresh button. Handy on a phone opened via `npm run dev -- --host`.
 * The change is usually already live through hot reload; Refresh starts the page fresh.
 */
export function DevUpdatePrompt() {
  const [updates, setUpdates] = useState(0)
  const [lastUpdate, setLastUpdate] = useState(() => new Date())

  useEffect(() => {
    const hot = import.meta.hot
    if (!hot) return
    const onUpdate = () => {
      setUpdates((n) => n + 1)
      setLastUpdate(new Date())
    }
    hot.on('vite:afterUpdate', onUpdate)
    return () => hot.off('vite:afterUpdate', onUpdate)
  }, [])

  // Always-on tag: if you can't see it, you're not on the dev server (e.g. Home Screen icon = live site).
  const tag = (
    <button
      type="button"
      className="dev-tag"
      aria-label="Dev server: tap to reload"
      onClick={() => window.location.reload()}
    >
      DEV ·{' '}
      {lastUpdate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </button>
  )

  if (updates === 0) return tag
  return (
    <>
      {tag}
      <div className="dev-update" role="status">
        <p>App updated{updates > 1 ? ` (${updates} changes)` : ''}</p>
        <button
          type="button"
          className="dev-update-refresh"
          onClick={() => window.location.reload()}
        >
          Refresh
        </button>
        <button
          type="button"
          className="dev-update-close"
          aria-label="Dismiss"
          onClick={() => setUpdates(0)}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </>
  )
}
