import { describe, expect, it, vi } from 'vitest'
import { parseBlocks, parseModule, parseModules } from '../../src/lib/validation'

const text = { type: 'text', body: 'hello' }

describe('parseBlocks', () => {
  it('keeps valid blocks', () => {
    const log = vi.fn()
    expect(parseBlocks([text], log)).toEqual([text])
    expect(log).not.toHaveBeenCalled()
  })
  it('skips and logs a corrupt block, keeps the rest', () => {
    const log = vi.fn()
    expect(parseBlocks([{ type: 'text' }, text], log)).toEqual([text])
    expect(log).toHaveBeenCalledTimes(1)
  })
  it('skips and logs an unknown block type', () => {
    const log = vi.fn()
    expect(parseBlocks([{ type: 'hologram' }, text], log)).toEqual([text])
    expect(log).toHaveBeenCalledTimes(1)
  })
  it('skips non-object items without throwing', () => {
    const log = vi.fn()
    expect(parseBlocks([null, 'x', 4, text], log)).toEqual([text])
    expect(log).toHaveBeenCalledTimes(3)
  })
  it('skips a quiz whose option value does not match its kind', () => {
    const log = vi.fn()
    const bad = {
      type: 'quiz',
      kind: 'undertone',
      questions: [
        {
          prompt: 'q',
          options: [
            { label: 'a', value: 'Round' },
            { label: 'b', value: 'Warm' },
          ],
        },
      ],
    }
    expect(parseBlocks([bad], log)).toEqual([])
    expect(log).toHaveBeenCalledTimes(1)
  })
  it('applies the checklist store default', () => {
    const [block] = parseBlocks([{ type: 'checklist', items: [{ id: 'a', label: 'A' }] }], vi.fn())
    expect(block).toMatchObject({ type: 'checklist', store: 'checklist' })
  })
  it('returns nothing when the body is not an array', () => {
    const log = vi.fn()
    expect(parseBlocks({ nope: true }, log)).toEqual([])
    expect(log).toHaveBeenCalledTimes(1)
  })
})

describe('parseModule / parseModules', () => {
  const row = { slug: 'm1', title: 'M1', sort_order: 2, body: [text] }
  it('parses a valid module', () => {
    expect(parseModule(row, vi.fn())).toEqual({
      slug: 'm1',
      title: 'M1',
      sortOrder: 2,
      blocks: [text],
    })
  })
  it('returns null for an invalid row', () => {
    expect(parseModule({ slug: 1 }, vi.fn())).toBeNull()
  })
  it('sorts by sort_order and drops invalid rows', () => {
    const result = parseModules([row, { ...row, slug: 'm0', sort_order: 1 }, 'junk'], vi.fn())
    expect(result.map((m) => m.slug)).toEqual(['m0', 'm1'])
  })
})
