import { describe, expect, it } from 'vitest'
import { parseLines } from '../../src/lib/inline-format'
import { onBackspace, onEnter, renumber } from '../../src/lib/list-typing'

const end = (v: string) => [v, v.length, v.length] as const

describe('typing lists in the editor', () => {
  it('continues a numbered list on Enter', () => {
    expect(onEnter(...end('1. hello world'))).toEqual({ value: '1. hello world\n2. ', caret: 18 })
  })

  it('continues dashes and bullets with the same marker', () => {
    expect(onEnter(...end('- one'))?.value).toBe('- one\n- ')
    expect(onEnter(...end('• one'))?.value).toBe('• one\n• ')
  })

  it('ends the list on Enter on an empty item', () => {
    expect(onEnter(...end('1. a\n2. '))).toEqual({ value: '1. a\n', caret: 5 })
  })

  it('leaves ordinary lines to the browser', () => {
    expect(onEnter(...end('Just a sentence.'))).toBeNull()
  })

  it('renumbers the rest of the list after inserting in the middle', () => {
    const v = '1. a\n2. c'
    expect(onEnter(v, 4, 4)?.value).toBe('1. a\n2. \n3. c')
  })

  it('removes a marker with Backspace', () => {
    const v = '1. a\n2. \n3. c'
    expect(onBackspace(v, 8, 8)).toEqual({ value: '1. a\n\n3. c', caret: 5 })
    expect(onBackspace('1. ab', 4, 4)).toBeNull()
  })

  it('renumbers each run from its first number', () => {
    expect(renumber('3. a\n3. b\ntext\n1. c\n1. d')).toBe('3. a\n4. b\ntext\n1. c\n2. d')
  })
})

describe('parseLines', () => {
  it('splits paragraphs and lists', () => {
    expect(
      parseLines('Intro line\nsecond line\n\n1. one\n2. **two**\n- dash\n• dot\n* star\n\nEnd'),
    ).toEqual([
      { kind: 'p', lines: ['Intro line second line'] },
      { kind: 'ol', start: 1, items: ['one', '**two**'] },
      { kind: 'dash', items: ['dash'] },
      { kind: 'ul', items: ['dot', 'star'] },
      { kind: 'p', lines: ['End'] },
    ])
  })

  it('keeps a numbered list starting where it was typed', () => {
    expect(parseLines('4. four')).toEqual([{ kind: 'ol', start: 4, items: ['four'] }])
  })

  it('does not mistake italics for a bullet', () => {
    expect(parseLines('*soft* words')).toEqual([{ kind: 'p', lines: ['*soft* words'] }])
  })
})

describe('parseLines blank lines', () => {
  it('starts a new list after a blank line', () => {
    expect(parseLines('1. a\n\n3. c')).toEqual([
      { kind: 'ol', start: 1, items: ['a'] },
      { kind: 'ol', start: 3, items: ['c'] },
    ])
  })
})

describe('parseLines with text pasted from a PDF', () => {
  it('lets single line breaks flow on', () => {
    expect(parseLines('Your skin tone is how light\nor deep you are.  \nNext bit.')).toEqual([
      { kind: 'p', lines: ['Your skin tone is how light or deep you are. Next bit.'] },
    ])
  })

  it('joins the wrapped rest of a list item onto it', () => {
    expect(
      parseLines('1. **Look:** golden suggests warm. Hard to call\nsuggests neutral.'),
    ).toEqual([
      {
        kind: 'ol',
        start: 1,
        items: ['**Look:** golden suggests warm. Hard to call suggests neutral.'],
      },
    ])
  })

  it('keeps one numbered list across blank lines while the numbers count up', () => {
    expect(parseLines('1. a\n\n2. b\n\n3. c')).toEqual([
      { kind: 'ol', start: 1, items: ['a', 'b', 'c'] },
    ])
  })

  it('keeps bold mini-headings and sign-offs on their own line', () => {
    expect(parseLines('Good skin first.\n**My routine**\n1. Toner')).toEqual([
      { kind: 'p', lines: ['Good skin first.', '**My routine**'] },
      { kind: 'ol', start: 1, items: ['Toner'] },
    ])
    expect(parseLines('a face to\nbeat. \n— Aisha ♥')).toEqual([
      { kind: 'p', lines: ['a face to beat.', '— Aisha ♥'] },
    ])
  })
})
