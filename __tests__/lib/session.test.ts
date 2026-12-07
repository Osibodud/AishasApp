import { describe, expect, it } from 'vitest'
import { compareSession } from '../../src/lib/session'

describe('compareSession', () => {
  it('match is ok', () => expect(compareSession('a', 'a', true)).toBe('ok'))
  it('mismatch signs out (a newer login elsewhere won)', () => {
    expect(compareSession('a', 'b', true)).toBe('sign-out')
  })
  it('offline is grace, even when tokens differ', () => {
    expect(compareSession('a', 'b', false)).toBe('grace')
    expect(compareSession('a', 'a', false)).toBe('grace')
    expect(compareSession(null, 'b', false)).toBe('grace')
  })
  it('missing local token while another device is registered signs out', () => {
    expect(compareSession(null, 'b', true)).toBe('sign-out')
  })
  it('nothing registered yet is ok (caller claims)', () => {
    expect(compareSession(null, null, true)).toBe('ok')
    expect(compareSession('a', null, true)).toBe('ok')
  })
})
