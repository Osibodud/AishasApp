import { APP_NAME } from '../../lib/brand'
import { shouldShowA2hs } from '../../lib/platform'
import { useUiStore } from '../../store/ui-store'

function isStandalone(): boolean {
  const iosFlag = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosFlag || window.matchMedia('(display-mode: standalone)').matches
}

/** Safari and the installed app have separate storage, so ask people to install before signing in. */
export function A2hsBanner() {
  const isDismissed = useUiStore((s) => s.isA2hsDismissed)
  const dismiss = useUiStore((s) => s.dismissA2hs)
  if (
    !shouldShowA2hs({ userAgent: navigator.userAgent, isStandalone: isStandalone(), isDismissed })
  ) {
    return null
  }
  return (
    <div className="a2hs-banner" role="note">
      <p>
        Tap <strong>Share</strong> → <strong>Add to Home Screen</strong> first
        <span className="visually-hidden">
          , then open {APP_NAME} from the new icon and sign in there.
        </span>
      </p>
      <button type="button" className="a2hs-close" aria-label="Dismiss" onClick={dismiss}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            d="M6 6l12 12M18 6L6 18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  )
}
