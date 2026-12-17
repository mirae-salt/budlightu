import { sendEligibleAt, windowStartedAt } from './business-days'

/**
 * Which invoices "2 · Send to AP" counts and posts.
 *
 * Mirrors the release, question and 24-hour rules in batch-approve, which has the final
 * say. The page and the tests both import this. The tests used to hold their own copy,
 * which honoured the BAM's confirmation while the page's version did not, so the tests
 * passed and confirmed invoices still could not be sent early.
 */
export type SendableInput = {
  released_at: string | null
  accepted_at: string | null
  sendMode: string | null
  /** True while the BAM has a question on this invoice that nobody has answered. */
  hasOpenQuestion: boolean
}

export function isSendable(inv: SendableInput, now = Date.now()): boolean {
  // Null check first: sendEligibleAt on an unreleased invoice throws and takes the page down.
  const start = windowStartedAt(inv.released_at)
  if (!start) return false
  if (inv.hasOpenQuestion) return false
  // The BAM confirming waives the wait, and only the wait (0037).
  if (inv.accepted_at) return true
  // A cohort that is not live waives the wait, same as the server.
  return inv.sendMode !== 'live' || now >= sendEligibleAt(start).getTime()
}
