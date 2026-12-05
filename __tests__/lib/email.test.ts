import { describe, expect, it } from 'vitest'
import { normaliseEmail } from '../../src/lib/email'

describe('normaliseEmail', () => {
  it('trims whitespace', () => expect(normaliseEmail('  a@b.com \n')).toBe('a@b.com'))
  it('lowercases mixed case', () =>
    expect(normaliseEmail('Aisha@Example.COM')).toBe('aisha@example.com'))
  it('leaves normalised input unchanged', () => expect(normaliseEmail('a@b.com')).toBe('a@b.com'))
})
