import { describe, expect, it } from 'vitest'
import { shouldShowA2hs } from '../../src/lib/platform'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0'

describe('shouldShowA2hs', () => {
  it('shows in an iPhone browser tab', () => {
    expect(shouldShowA2hs({ userAgent: IPHONE, isStandalone: false, isDismissed: false })).toBe(
      true,
    )
  })
  it('hides once installed', () => {
    expect(shouldShowA2hs({ userAgent: IPHONE, isStandalone: true, isDismissed: false })).toBe(
      false,
    )
  })
  it('hides once dismissed', () => {
    expect(shouldShowA2hs({ userAgent: IPHONE, isStandalone: false, isDismissed: true })).toBe(
      false,
    )
  })
  it('hides on desktop', () => {
    expect(shouldShowA2hs({ userAgent: DESKTOP, isStandalone: false, isDismissed: false })).toBe(
      false,
    )
  })
})

describe('shouldShowA2hs on Android', () => {
  it('shows in an Android browser tab', () => {
    const ua = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/130.0 Mobile Safari/537.36'
    expect(shouldShowA2hs({ userAgent: ua, isStandalone: false, isDismissed: false })).toBe(true)
  })
})
