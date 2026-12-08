// Keeps whatever the person is typing into visible above the iOS keyboard.
//
// Safari doesn't reliably move a focused field clear of the keyboard,
// especially in an installed PWA, and when it does it snaps. Instead we follow
// the visual viewport (the part of the page not covered by the keyboard) in
// step with the keyboard animation and publish it as CSS variables:
//   --vvh       height of the visible area
//   --vv-top    how far Safari has panned that area down
//   --kb-inset  keyboard height
// and set [data-keyboard] while the keyboard is up. The layout then resizes
// with the keyboard frame by frame, so nothing jumps.

const FIELD_SELECTOR = [
  'input:not([type="checkbox"]):not([type="radio"]):not([type="range"])',
  ':not([type="button"]):not([type="submit"]):not([type="file"])',
  ',textarea,select,[contenteditable="true"]',
].join('')

const KEYBOARD_MIN_PX = 80
const MARGIN_PX = 24
const SETTLE_MS = 200

export function installKeyboardAvoid(): () => void {
  const viewport = window.visualViewport
  const root = document.documentElement
  let timer: number | undefined
  let frame = 0

  function sync() {
    frame = 0
    if (!viewport) return
    const inset = Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop))
    const open = inset > KEYBOARD_MIN_PX
    root.style.setProperty('--vvh', `${Math.round(viewport.height)}px`)
    root.style.setProperty('--vv-top', `${Math.round(viewport.offsetTop)}px`)
    root.style.setProperty('--kb-inset', open ? `${inset}px` : '0px')
    root.toggleAttribute('data-keyboard', open)
    root.style.setProperty('--kb-shift', `${open ? authShift(viewport) : 0}px`)
  }

  // Sign-in screen: instead of resizing the page (which made the card jump), slide
  // the brand and card up with a CSS transform, just far enough to put the field in
  // the middle of the space above the keyboard. The transition in app.css makes it
  // glide; transforms don't move the page, so iOS has nothing to fight.
  function authShift(vv: VisualViewport): number {
    const field = activeField()
    const block = field?.closest('.auth-screen > *')
    if (!field || !(block instanceof HTMLElement)) return 0
    const moved = new DOMMatrixReadOnly(getComputedStyle(block).transform).m42
    const rect = field.getBoundingClientRect()
    const bottom = rect.bottom - moved
    const visibleBottom = vv.offsetTop + vv.height - MARGIN_PX
    if (bottom <= visibleBottom) return 0
    const centre = rect.top - moved + rect.height / 2
    return Math.max(0, Math.round(centre - (vv.offsetTop + vv.height / 2)))
  }

  // Follow every viewport change, at most once per frame.
  function follow() {
    if (!frame) frame = requestAnimationFrame(sync)
  }

  function activeField(): HTMLElement | null {
    const el = document.activeElement
    return el instanceof HTMLElement && el.matches(FIELD_SELECTOR) ? el : null
  }

  // Only scroll if the field is still hidden or cramped once things stop moving.
  function reveal() {
    const el = activeField()
    if (!el || !viewport) return
    if (el.closest('.auth-screen')) return // handled by the slide above
    const rect = el.getBoundingClientRect()
    const top = viewport.offsetTop + MARGIN_PX
    const bottom = viewport.offsetTop + viewport.height - MARGIN_PX
    if (rect.top >= top && rect.bottom <= bottom) return
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' })
  }

  function settle() {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      sync()
      reveal()
    }, SETTLE_MS)
  }

  function onViewportChange() {
    follow()
    settle()
  }

  function onFocusChange() {
    follow()
    settle()
  }

  // Safari snaps the page to the field the instant it takes focus, which is the
  // stiff first-tap jump. Focusing it ourselves with preventScroll stops that
  // snap, so only the frame-by-frame resize above moves things.
  function onTouchEnd(e: TouchEvent) {
    const target = e.target
    if (!(target instanceof HTMLElement) || !target.matches(FIELD_SELECTOR)) return
    if (document.activeElement === target || !e.cancelable) return
    if (target instanceof HTMLInputElement && target.disabled) return
    e.preventDefault()
    target.focus({ preventScroll: true })
  }

  document.addEventListener('touchend', onTouchEnd, { passive: false })
  document.addEventListener('focusin', onFocusChange)
  document.addEventListener('focusout', onFocusChange)
  viewport?.addEventListener('resize', onViewportChange)
  viewport?.addEventListener('scroll', follow)
  sync()

  return () => {
    window.clearTimeout(timer)
    cancelAnimationFrame(frame)
    document.removeEventListener('touchend', onTouchEnd)
    document.removeEventListener('focusin', onFocusChange)
    document.removeEventListener('focusout', onFocusChange)
    viewport?.removeEventListener('resize', onViewportChange)
    viewport?.removeEventListener('scroll', follow)
  }
}
