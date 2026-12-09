import { useEffect, useRef } from 'react'
import { createCaustics, type CausticsColours } from './caustics'

/**
 * Animated swimming-pool light behind the sign-in screens (see caustics.ts for how it is
 * rendered). Decoration only: hidden from screen readers and ignores taps. Draws one still
 * frame for reduced motion, pauses while the app is hidden, and falls back to a still pool
 * picture (CSS, .pool-bg) if WebGL is not available. Runs outside React's render cycle,
 * so animation frames never re-render the page.
 */

// Up to 60 fps for smooth motion (also on 120 Hz screens, to save battery). The small allowance
// stops timer jitter from making it skip every other frame.
const FRAME_MS = 1000 / 60 - 2
const MAX_STEP_S = 0.1 // after a pause, carry on smoothly instead of jumping ahead
const STILL_TIME_S = 40 // the moment shown when motion is reduced

function cssColour(name: string, fallback: [number, number, number]): [number, number, number] {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const hex = /^#([0-9a-f]{6})$/i.exec(value)?.[1]
  if (!hex) return fallback
  const n = parseInt(hex, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function cssNumber(name: string, fallback: number): number {
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name))
  return Number.isFinite(value) ? value : fallback
}

export function PoolBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const colours: CausticsColours = {
      base: cssColour('--auth-bg', [0.99, 0.8, 0.79]),
      light: cssColour('--auth-pool-light', [1, 0.97, 0.94]),
      glow: cssColour('--auth-pool-glow', [1, 0.89, 0.88]),
      shade: cssColour('--auth-pool-shade', [0.93, 0.69, 0.71]),
      strength: cssNumber('--auth-pool-strength', 1),
    }
    const caustics = createCaustics(canvas, colours)
    if (!caustics) return // the CSS still picture stays

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let last = 0
    let previous = 0
    // Start somewhere different on each visit; the waves never line up into a loop anyway.
    let seconds = Math.random() * 600

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - last < FRAME_MS) return
      // Only time the app is visible counts, so returning to it never jumps the pattern.
      seconds += previous ? Math.min((now - previous) / 1000, MAX_STEP_S) : 0
      previous = now
      last = now
      caustics.render(seconds)
    }
    const onResize = () => {
      caustics.resize()
      caustics.render(still ? STILL_TIME_S : seconds)
    }

    canvas.classList.add('is-live')
    if (still) caustics.render(STILL_TIME_S)
    else frame = requestAnimationFrame(tick) // requestAnimationFrame pauses while hidden
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
      caustics.destroy()
    }
  }, [])

  return <canvas ref={canvasRef} className="pool-bg" aria-hidden="true" />
}
