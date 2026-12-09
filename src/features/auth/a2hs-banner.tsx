import { useEffect, useState } from 'react'
import { a2hsKind } from '../../lib/platform'

const KEY = 'bfu-a2hs-dismissed-at'
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
}

function isStandalone(): boolean {
  const iosFlag = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosFlag || (window.matchMedia?.('(display-mode: standalone)').matches ?? false)
}

function recentlyDismissed(): boolean {
  try {
    const at = Number(localStorage.getItem(KEY))
    return at > 0 && Date.now() - at < WEEK_MS
  } catch {
    return false
  }
}

function ShareGlyph() {
  return (
    <svg className="a2hs-glyph" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
      <path
        d="M12 3v12M8 7l4-4 4 4M6 11H5v9h14v-9h-1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Slim "add me to your home screen" bar for phone browser tabs. Hidden in the installed app and on desktop. */
export function A2hsBanner() {
  const kind = a2hsKind(navigator.userAgent)
  const [hidden, setHidden] = useState(() => isStandalone() || recentlyDismissed())
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setInstallEvent(e as InstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  if (!kind || hidden) return null

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, String(Date.now()))
    } catch {
      /* private mode: just hide for this visit */
    }
    setHidden(true)
  }

  return (
    <div className="a2hs-banner" role="note">
      <p>
        {kind === 'ios' ? (
          <>
            For the best experience, tap <strong>Share</strong> <ShareGlyph />, then{' '}
            <strong>Add to Home Screen</strong>
          </>
        ) : installEvent ? (
          <>For the best experience, install the app</>
        ) : (
          <>
            For the best experience, tap the browser menu, then <strong>Add to Home screen</strong>
          </>
        )}
      </p>
      {kind === 'android' && installEvent && (
        <button
          type="button"
          className="a2hs-install"
          onClick={() => {
            void installEvent.prompt()
            setInstallEvent(null)
          }}
        >
          Install
        </button>
      )}
      <button type="button" className="a2hs-close" aria-label="Dismiss" onClick={dismiss}>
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
  )
}
