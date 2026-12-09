import { describe, expect, it } from 'vitest'
import { parseInline } from '../../src/lib/inline-format'

const r = (text: string, bold = false, italic = false) => ({ text, bold, italic })

describe('parseInline', () => {
  it('leaves plain text alone', () => {
    expect(parseInline('Just words.')).toEqual([r('Just words.')])
  })

  it('reads bold, italic and both', () => {
    expect(parseInline('A **bold** and *soft* and ***loud*** end')).toEqual([
      r('A '),
      r('bold', true),
      r(' and '),
      r('soft', false, true),
      r(' and '),
      r('loud', true, true),
      r(' end'),
    ])
  })

  it('keeps lone or spaced asterisks as typed', () => {
    expect(parseInline('5 * 3 = 15 and a * star')).toEqual([r('5 * 3 = 15 and a * star')])
    expect(parseInline('**unclosed')).toEqual([r('**unclosed')])
  })

  it('never turns text into markup', () => {
    expect(parseInline('**<b>hi</b>**')).toEqual([r('<b>hi</b>', true)])
  })
})
