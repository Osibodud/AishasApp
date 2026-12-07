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
    <div className="card" role="note">
      <p>
        <strong>Add to Home Screen before signing in.</strong> Tap Share, then “Add to Home Screen”,
        and open {APP_NAME} from the new icon. You’ll sign in there.
      </p>
      <button type="button" onClick={dismiss}>
        Dismiss
      </button>
    </div>
  )
}
