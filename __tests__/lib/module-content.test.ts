import { describe, expect, it } from 'vitest'
import { MODULES } from '../../src/content/new-modules'
import { validateModules } from '../../src/lib/module-content'

const warm = {
  name: 'Warm',
  description: 'Golden, honey, copper or red-gold tones.',
  jewellery: 'Gold',
  colours: ['#673821', '#A76D47', '#d39161', '#c56941', '#844f46'],
  spot: ['Veins look green or olive'],
  suitsNote: 'Shades marked W, G or golden',
  risks: ['Can look orange', 'Can appear too warm'],
}
const mod = (blocks: unknown[]) => [{ title: 'T', subtitle: 'S', blocks }]

describe('validateModules', () => {
  it('accepts the module content the app ships with, unchanged', () => {
    expect(validateModules(JSON.parse(JSON.stringify(MODULES)))).toEqual(MODULES)
  })

  it('accepts an undertone block and lower-cases its colours', () => {
    const out = validateModules(mod([{ type: 'undertones', items: [warm] }]))
    expect(out?.[0]?.blocks[0]).toEqual({
      type: 'undertones',
      items: [{ ...warm, colours: warm.colours.map((c) => c.toLowerCase()) }],
    })
  })

  it('drops fields it does not know', () => {
    const out = validateModules(
      mod([{ type: 'undertones', items: [{ ...warm, extra: 'x' }], junk: 1 }]),
    )
    expect(out?.[0]?.blocks[0]).not.toHaveProperty('junk')
    expect(out?.[0]?.blocks[0]).toHaveProperty('items.0.name', 'Warm')
    expect(JSON.stringify(out)).not.toContain('extra')
  })

  it('refuses a bad jewellery tag, colour or shape', () => {
    expect(
      validateModules(mod([{ type: 'undertones', items: [{ ...warm, jewellery: 'Rose gold' }] }])),
    ).toBeNull()
    expect(
      validateModules(mod([{ type: 'undertones', items: [{ ...warm, colours: ['red'] }] }])),
    ).toBeNull()
    expect(
      validateModules(mod([{ type: 'undertones', items: [{ ...warm, risks: [42] }] }])),
    ).toBeNull()
    expect(validateModules(mod([{ type: 'undertones', items: [] }]))).toBeNull()
    expect(validateModules(mod([{ type: 'script', text: 'x' }]))).toBeNull()
    expect(validateModules([])).toBeNull()
  })

  it('reads older saves: ignores suits colour chips and fills in the new fields', () => {
    const old: Record<string, unknown> = { ...warm }
    delete old.suitsNote
    delete old.risks
    const out = validateModules(
      mod([{ type: 'undertones', items: [{ ...old, suits: ['#c8553d'] }] }]),
    )
    expect(out?.[0]?.blocks[0]).toHaveProperty('items.0.suitsNote', '')
    expect(out?.[0]?.blocks[0]).toHaveProperty('items.0.risks', [])
    expect(JSON.stringify(out)).not.toContain('suits"')
  })

  it('round-trips through JSON as the editor sends it', () => {
    const once = validateModules(
      mod([
        { type: 'p', text: 'Hi' },
        { type: 'undertones', items: [warm] },
      ]),
    )
    expect(validateModules(JSON.parse(JSON.stringify(once)))).toEqual(once)
  })
})
