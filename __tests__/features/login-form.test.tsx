import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SendResult, VerifyResult } from '../../src/features/auth/auth-api'
import { LoginForm } from '../../src/features/auth/login-form'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

function setup(send: SendResult = { ok: true }, verify: VerifyResult = { ok: true }) {
  const onSendCode = vi.fn().mockResolvedValue(send)
  const onVerify = vi.fn().mockResolvedValue(verify)
  render(<LoginForm onSendCode={onSendCode} onVerify={onVerify} />)
  return { onSendCode, onVerify }
}

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement

async function reachCodeStep() {
  fireEvent.change(screen.getByLabelText('Buyer Email'), {
    target: { value: '  Aisha@Example.COM ' },
  })
  fireEvent.click(button('Send me my code'))
  return screen.findByLabelText('8-digit code')
}

describe('LoginForm', () => {
  it('disables Send me my code until the email looks valid', () => {
    setup()
    expect(button('Send me my code').disabled).toBe(true)
    fireEvent.change(screen.getByLabelText('Buyer Email'), { target: { value: 'a@b.com' } })
    expect(button('Send me my code').disabled).toBe(false)
  })

  it('sends a normalised email and moves to the code step', async () => {
    const { onSendCode } = setup()
    await reachCodeStep()
    expect(onSendCode).toHaveBeenCalledWith('aisha@example.com')
  })

  it('code input keeps digits only, capped at 8; Sign in enables at 8', async () => {
    setup()
    const input = (await reachCodeStep()) as HTMLInputElement
    expect(input.autocomplete).toBe('one-time-code')
    fireEvent.change(input, { target: { value: '12ab34' } })
    expect(input.value).toBe('1234')
    expect(button('Sign in').disabled).toBe(true)
    fireEvent.change(input, { target: { value: '1234 5678 99' } })
    expect(input.value).toBe('12345678')
    expect(button('Sign in').disabled).toBe(false)
  })

  it('verifies with the normalised email and code', async () => {
    const { onVerify } = setup()
    const input = await reachCodeStep()
    fireEvent.change(input, { target: { value: '12345678' } })
    fireEvent.click(button('Sign in'))
    await vi.waitFor(() => expect(onVerify).toHaveBeenCalledWith('aisha@example.com', '12345678'))
  })

  it('shows an error when the code is wrong', async () => {
    setup({ ok: true }, { ok: false })
    const input = await reachCodeStep()
    fireEvent.change(input, { target: { value: '12345678' } })
    fireEvent.click(button('Sign in'))
    expect((await screen.findByRole('alert')).textContent).toContain('didn’t work')
  })

  it('shows the non-buyer message when the bouncer rejects the email', async () => {
    setup({ ok: false, reason: 'not-a-buyer' })
    fireEvent.change(screen.getByLabelText('Buyer Email'), { target: { value: 'x@y.com' } })
    fireEvent.click(button('Send me my code'))
    expect((await screen.findByRole('alert')).textContent).toContain('couldn’t find a purchase')
    expect(button('Try a different email')).toBeTruthy()
  })

  it('shows a generic error (not the non-buyer message) on other send failures', async () => {
    setup({ ok: false, reason: 'error' })
    fireEvent.change(screen.getByLabelText('Buyer Email'), { target: { value: 'x@y.com' } })
    fireEvent.click(button('Send me my code'))
    expect((await screen.findByRole('alert')).textContent).toContain('couldn’t send a code')
  })

  it('returns to the code step after a reload shortly after a code was sent', async () => {
    setup()
    await reachCodeStep()
    cleanup()
    setup()
    const input = (await screen.findByLabelText('8-digit code')) as HTMLInputElement
    expect(input).toBeTruthy()
    expect(screen.getByText(/aisha@example.com/)).toBeTruthy()
  })

  it('forgets the pending code once the person goes back to a different email', async () => {
    setup()
    await reachCodeStep()
    fireEvent.click(button('Use a different email'))
    cleanup()
    setup()
    expect(screen.getByLabelText('Buyer Email')).toBeTruthy()
  })
})
