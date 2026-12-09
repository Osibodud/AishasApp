import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import Guides from '../../src/app/routes/guides'
import Studio from '../../src/app/routes/studio'
import Vanity from '../../src/app/routes/vanity'
import { useProfileStore } from '../../src/store/profile-store'

afterEach(cleanup)
beforeEach(() => useProfileStore.getState().reset())

const inRouter = (node: ReactNode) => render(<MemoryRouter>{node}</MemoryRouter>)
const activeCard = () => document.querySelector('[aria-current="step"]')

describe('Guides face canvas', () => {
  it('shows prep and wet base together at first and selects a zone from the face', () => {
    inRouter(<Guides />)
    expect(screen.getAllByRole('article')).toHaveLength(5)
    fireEvent.click(screen.getByRole('button', { name: /Purple zone: Cream Bronzer/ }))
    expect(activeCard()?.textContent).toContain('Cream Bronzer')
  })

  it('a layer button shows only that layer', () => {
    inRouter(<Guides />)
    fireEvent.click(screen.getByRole('button', { name: 'Prep' }))
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect((screen.getByRole('switch') as HTMLButtonElement).getAttribute('aria-checked')).toBe(
      'false',
    )
  })

  it('opens on the saved face shape', () => {
    useProfileStore.getState().setFaceShape('Heart')
    inRouter(<Guides />)
    expect(screen.getByText(/Face Shape: Heart/)).toBeTruthy()
  })

  it('a guide that is not ready says so', () => {
    inRouter(<Guides />)
    fireEvent.click(screen.getByRole('button', { name: 'Eyeshadow' }))
    expect(screen.getByRole('status').textContent).toContain('coming soon')
  })
})

describe('My Vanity', () => {
  it('starts the shade table with one row per layer and saves edits', () => {
    inRouter(<Vanity />)
    expect((screen.getByLabelText('Layer, row 1') as HTMLInputElement).value).toBe('Moisture')
    fireEvent.change(screen.getByLabelText('My shade, row 2'), { target: { value: 'X 330' } })
    fireEvent.click(screen.getByRole('button', { name: 'Matched, row 2' }))
    const note = useProfileStore.getState().shadeNotes[1]
    expect(note?.myShade).toBe('X 330')
    expect(note?.isMatched).toBe(true)
  })

  it('shows saved traits on the card and ticks the checklist', () => {
    useProfileStore.getState().setUndertone('Warm')
    inRouter(<Vanity />)
    expect(screen.getByText('Warm')).toBeTruthy()
    fireEvent.click(screen.getAllByRole('checkbox')[0]!)
    expect(useProfileStore.getState().checklistState['check-1']).toBe(true)
  })
})

describe('Studio Tools', () => {
  it('flips the splurge card', () => {
    inRouter(<Studio />)
    const card = screen.getByRole('button', { name: /Splurge vs High Street/ })
    fireEvent.click(card)
    expect(card.getAttribute('aria-pressed')).toBe('true')
  })
})
