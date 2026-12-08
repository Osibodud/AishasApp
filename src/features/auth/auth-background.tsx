import { useState } from 'react'
import { CrtWarp } from './crt-warp'

/**
 * Animated CRT-warp background behind the sign-in screens: white waves on blush pink.
 * Lava-lamp look: soft, rounded pink blobs, blurred by .auth-bg in app.css. Started from D's
 * React Bits "CRT Warp" settings, then made slower, pinker and softer. Taps and touches do not
 * affect it (no channel flip, no finger swirl). Tweak the look here.
 * crt-warp.tsx caps it at 60 fps, pauses it while hidden and holds one still frame for
 * reduced motion.
 */
// The intro (waves fading in) is for a first look. If the background was on screen a
// moment ago, e.g. you went to your email app and the page reloaded on return, skip
// it so nothing seems to restart.
const SEEN_KEY = 'bb-bg-seen'
const RECENT_MS = 3 * 60 * 1000

function wasSeenRecently(): boolean {
  try {
    const at = Number(localStorage.getItem(SEEN_KEY))
    localStorage.setItem(SEEN_KEY, String(Date.now()))
    return Number.isFinite(at) && at > 0 && Date.now() - at < RECENT_MS
  } catch {
    return false
  }
}

export function AuthBackground() {
  const [skipIntro] = useState(wasSeenRecently)
  return (
    <CrtWarp
      className="auth-bg"
      color="#ffffff"
      backgroundColor="#fccbca"
      lightMode={false}
      mask="aperture"
      speed={0.5}
      variation={0}
      waveAmplitude={0.48}
      waveFrequency={3.2}
      levels={3}
      columns={160}
      persistence={0.8}
      curvature={0.35}
      corners={0}
      scanlineStrength={0.25}
      scanlineFrequency={260}
      maskStrength={0.1}
      bloom={1}
      bloomRadius={3}
      rgbShift={0}
      noise={0.06}
      flicker={0.1}
      interference={0}
      vignette={0.45}
      brightness={0.9}
      intro={!skipIntro}
      mouseReact={false}
      mouseStrength={0.5}
      changeOnClick={false}
      // Blurred anyway, so 1x pixel density is plenty and saves battery
      dpr={1}
      paused={false}
      roundShapes
    />
  )
}
