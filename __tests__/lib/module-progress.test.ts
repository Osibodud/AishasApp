import { beforeEach, describe, expect, it } from 'vitest'
import {
  markFinished,
  moduleProgress,
  moduleState,
  recordProgress,
} from '../../src/lib/module-progress'

describe('module progress', () => {
  beforeEach(() => localStorage.clear())

  it('starts at zero and only goes up', () => {
    expect(moduleProgress('1')).toBe(0)
    recordProgress('1', 0.4)
    recordProgress('1', 0.2)
    expect(moduleProgress('1')).toBe(0.4)
  })

  it('counts reaching the end, or tapping Next, as finished', () => {
    recordProgress('2', 0.97)
    expect(moduleProgress('2')).toBe(1)
    markFinished('3')
    expect(moduleState(moduleProgress('3'))).toBe('done')
  })

  it('maps progress to Up next / In progress / Done', () => {
    expect(moduleState(0)).toBe('next')
    expect(moduleState(0.3)).toBe('now')
    expect(moduleState(1)).toBe('done')
  })

  it('ignores broken saved data', () => {
    localStorage.setItem('bb-module-progress', '{not json')
    expect(moduleProgress('1')).toBe(0)
    localStorage.setItem('bb-module-progress', JSON.stringify({ 1: 'lots', 2: 0.5 }))
    expect(moduleProgress('1')).toBe(0)
    expect(moduleProgress('2')).toBe(0.5)
  })
})
