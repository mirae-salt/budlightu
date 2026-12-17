import { describe, it, expect } from 'vitest'
import { canConfirmInvoice, type ConfirmableInput } from '../lib/invoice-confirm'

const released: ConfirmableInput = {
  status: 'draft',
  released_at: '2026-12-16T15:00:00Z',
  accepted_at: null,
  hasOpenQuestion: false
}

describe('canConfirmInvoice', () => {
  it('offers the button on a released invoice nobody questioned', () => {
    expect(canConfirmInvoice(released)).toBe(true)
  })

  it('does not offer it before the invoice is released', () => {
    expect(canConfirmInvoice({ ...released, released_at: null })).toBe(false)
  })

  it('does not offer it while a question is unanswered', () => {
    expect(canConfirmInvoice({ ...released, hasOpenQuestion: true })).toBe(false)
  })

  it('does not offer it again once confirmed', () => {
    expect(canConfirmInvoice({ ...released, accepted_at: '2026-12-16T16:00:00Z' })).toBe(false)
  })

  it.each(['approved', 'sent', 'paid', 'void'])('does not offer it on a %s invoice', status => {
    expect(canConfirmInvoice({ ...released, status })).toBe(false)
  })
})
