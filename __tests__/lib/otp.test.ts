import { describe, expect, it } from 'vitest'
import { isNotABuyerError, isValidOtp, OTP_LENGTH, sanitiseOtp } from '../../src/lib/otp'

describe('otp', () => {
  it('is 8 digits', () => expect(OTP_LENGTH).toBe(8))
  it('sanitise strips non-digits (autofill with spaces/dashes)', () => {
    expect(sanitiseOtp('1234 5678')).toBe('12345678')
    expect(sanitiseOtp('12-34-56-78')).toBe('12345678')
    expect(sanitiseOtp('abc')).toBe('')
  })
  it('sanitise caps at the OTP length', () => expect(sanitiseOtp('1234567890')).toBe('12345678'))
  it('valid only at exactly 8 digits', () => {
    expect(isValidOtp('12345678')).toBe(true)
    expect(isValidOtp('1234567')).toBe(false)
    expect(isValidOtp('123456789')).toBe(false)
    expect(isValidOtp('1234567a')).toBe(false)
    expect(isValidOtp('')).toBe(false)
  })
  it('detects the bouncer rejection message', () => {
    expect(isNotABuyerError('not_a_buyer')).toBe(true)
    expect(isNotABuyerError('Error: not_a_buyer (403)')).toBe(true)
    expect(isNotABuyerError('Error sending confirmation email')).toBe(false)
  })
})
