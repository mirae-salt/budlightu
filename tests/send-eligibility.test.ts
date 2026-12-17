import { describe, it, expect } from 'vitest'
import { isSendable } from '../lib/invoice-sendable'

const released = '2026-09-16T13:00:00Z'
const dayLater = Date.parse('2026-09-17T13:00:00Z')
const anHourLater = Date.parse('2026-09-16T14:00:00Z')

describe('which invoices the AP button will actually send', () => {
  it('an unreleased draft is not sendable, and asking does not throw', () => {
    expect(() => isSendable({ released_at: null, accepted_at: null, sendMode: 'live', hasOpenQuestion: false }))
      .not.toThrow()
    expect(isSendable({ released_at: null, accepted_at: null, sendMode: 'live', hasOpenQuestion: false })).toBe(false)
  })

  it('an open question blocks it however long it has been', () => {
    expect(isSendable({ released_at: released, accepted_at: null, sendMode: 'live', hasOpenQuestion: true }, dayLater))
      .toBe(false)
  })

  it('inside the window it waits, after the window it goes', () => {
    const inv = { released_at: released, accepted_at: null, sendMode: 'live', hasOpenQuestion: false }
    expect(isSendable(inv, anHourLater)).toBe(false)
    expect(isSendable(inv, dayLater)).toBe(true)
  })

  it('the BAM confirming clears it straight away', () => {
    expect(isSendable(
      { released_at: released, accepted_at: '2026-09-16T13:30:00Z', sendMode: 'live', hasOpenQuestion: false },
      anHourLater
    )).toBe(true)
  })

  it('a confirmation does not override an open question or a missing release', () => {
    const confirmed = { accepted_at: '2026-09-16T13:30:00Z', sendMode: 'live' }
    expect(isSendable({ ...confirmed, released_at: released, hasOpenQuestion: true }, anHourLater)).toBe(false)
    expect(isSendable({ ...confirmed, released_at: null, hasOpenQuestion: false }, anHourLater)).toBe(false)
  })

  it('a rehearsing cohort does not wait, but still has to be released', () => {
    expect(isSendable({ released_at: released, accepted_at: null, sendMode: 'dryrun', hasOpenQuestion: false }, anHourLater))
      .toBe(true)
    expect(isSendable({ released_at: null, accepted_at: null, sendMode: 'dryrun', hasOpenQuestion: false }, anHourLater))
      .toBe(false)
  })
})
