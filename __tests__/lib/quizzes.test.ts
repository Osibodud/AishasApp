import { describe, expect, it } from 'vitest'
import { scoreFaceShape, scoreSkinType, scoreUndertone } from '../../src/lib/quizzes'
import { FACE_SHAPES, SKIN_TYPES, UNDERTONES } from '../../src/types/enums'

const noFlags = { isSensitive: false, isAcneProne: false }

describe('scoreUndertone', () => {
  it.each(UNDERTONES)('all-%s answers give %s without a prompt', (u) => {
    expect(scoreUndertone([u, u, u])).toEqual({ result: u, needsSwatchTest: false })
  })
  it('clear majority wins', () => {
    expect(scoreUndertone(['Warm', 'Warm', 'Cool'])).toEqual({
      result: 'Warm',
      needsSwatchTest: false,
    })
  })
  it('two-way tie is Neutral plus swatch-test prompt', () => {
    expect(scoreUndertone(['Warm', 'Cool'])).toEqual({ result: 'Neutral', needsSwatchTest: true })
  })
  it('three-way mix is Neutral plus swatch-test prompt', () => {
    expect(scoreUndertone(['Warm', 'Cool', 'Olive'])).toEqual({
      result: 'Neutral',
      needsSwatchTest: true,
    })
  })
  it('no answers returns null', () => expect(scoreUndertone([])).toBeNull())
})

describe('scoreSkinType', () => {
  it.each(SKIN_TYPES)('observation %s maps to %s', (t) => {
    expect(scoreSkinType([t, t], noFlags)?.skinType).toBe(t)
  })
  it('flags are independent of the type', () => {
    for (const isSensitive of [true, false]) {
      for (const isAcneProne of [true, false]) {
        expect(scoreSkinType(['Dry', 'Dry'], { isSensitive, isAcneProne })).toEqual({
          skinType: 'Dry',
          isSensitive,
          isAcneProne,
        })
      }
    }
  })
  it('a tie is Combination', () =>
    expect(scoreSkinType(['Dry', 'Oily'], noFlags)?.skinType).toBe('Combination'))
  it('no answers returns null', () => expect(scoreSkinType([], noFlags)).toBeNull())
})

describe('scoreFaceShape', () => {
  it.each(FACE_SHAPES)('all-%s answers give %s', (s) => {
    expect(scoreFaceShape([s, s, s])).toEqual({ result: s, alsoClose: [], needsMirrorCheck: false })
  })
  it('tie gives first-answered shape, lists the rest, asks for a mirror check', () => {
    expect(scoreFaceShape(['Round', 'Square', 'Round', 'Square'])).toEqual({
      result: 'Round',
      alsoClose: ['Square'],
      needsMirrorCheck: true,
    })
  })
  it('no answers returns null', () => expect(scoreFaceShape([])).toBeNull())
})
