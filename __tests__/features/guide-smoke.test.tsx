import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PLACEHOLDER_MODULES } from '../../src/fixtures/placeholder-modules'
import { BlockRenderer } from '../../src/features/guide'
import { parseModules } from '../../src/lib/validation'
import { useProfileStore } from '../../src/store/profile-store'

afterEach(cleanup)

const getModules = () => parseModules(PLACEHOLDER_MODULES)

describe('every fixture module renders cleanly', () => {
  it.each(getModules().map((m) => [m.slug, m] as const))('%s', (_slug, module) => {
    const error = vi.spyOn(console, 'error')
    const warn = vi.spyOn(console, 'warn')
    render(<BlockRenderer blocks={module.blocks} />)
    expect(error).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('interactions', () => {
  it('undertone quiz: submit disabled until answered, then saves result', () => {
    const module = getModules().find((m) => m.slug === 'module-1')
    if (!module) throw new Error('fixture missing')
    render(<BlockRenderer blocks={module.blocks} />)
    const submit = screen.getByRole('button', { name: 'See my result' })
    expect((submit as HTMLButtonElement).disabled).toBe(true)
    for (const group of [
      'Placeholder question 1',
      'Placeholder question 2',
      'Placeholder question 3',
    ]) {
      const radios = screen.getByRole('group', { name: group }).querySelectorAll('input')
      fireEvent.click(radios[0]!)
    }
    fireEvent.click(submit)
    expect(useProfileStore.getState().undertone).toBe('Warm')
  })

  it('shade notes: add and edit a row', () => {
    const module = getModules().find((m) => m.slug === 'module-4')
    if (!module) throw new Error('fixture missing')
    render(<BlockRenderer blocks={module.blocks} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add a shade' }))
    fireEvent.change(screen.getByLabelText('Brand, row 1'), { target: { value: 'X' } })
    expect(useProfileStore.getState().shadeNotes[0]?.brand).toBe('X')
  })
})
