import { useRegisterSW } from 'virtual:pwa-register/react'

export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!needRefresh) return null
  return (
    <div role="status">
      A new version is available.{' '}
      <button type="button" onClick={() => void updateServiceWorker()}>
        Refresh
      </button>
    </div>
  )
}
