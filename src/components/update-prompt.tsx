import { useRegisterSW } from 'virtual:pwa-register/react'

/** "New version" bar, fixed above the bottom safe area and Safari's toolbar. Shows on every screen, sign-in included. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null
  return (
    <div className="update-bar" role="status">
      <span>A new version is available.</span>
      <button type="button" onClick={() => void updateServiceWorker(true)}>
        Refresh
      </button>
    </div>
  )
}
