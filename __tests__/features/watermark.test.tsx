import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Watermark } from '../../src/features/auth/watermark'

afterEach(cleanup)

describe('Watermark', () => {
  it('shows the buyer email, hidden from screen readers', () => {
    render(<Watermark email="aisha@example.com" />)
    const el = screen.getByText('aisha@example.com')
    expect(el.getAttribute('aria-hidden')).toBe('true')
  })
  it('renders nothing without an email', () => {
    const { container } = render(<Watermark email={null} />)
    expect(container.firstChild).toBeNull()
  })
})
