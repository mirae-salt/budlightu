/**
 * When a BAM is offered the "Confirm it is correct" button on their own invoice.
 *
 * It used to be offered only on an invoice they had raised a question about, once that
 * question was answered. An invoice nobody questioned could only go out on silence, so a
 * BAM who had checked theirs and was happy with it had no way to say so, and the program
 * managers had to wait out the 24 hours on every one of them.
 *
 * Now any released invoice can be confirmed. What confirming waives has not changed: the
 * wait, and only the wait (see app/api/portal/invoices/confirm/route.ts and migration
 * 0037). An unanswered question still holds the invoice, so the button is not offered
 * while one is open.
 *
 * Kept as a function so the rule can be tested; it previously lived inside JSX.
 */
export type ConfirmableInput = {
  status: string
  released_at: string | null
  accepted_at: string | null
  /** True while the BAM has a question on this invoice that nobody has answered. */
  hasOpenQuestion: boolean
}

export function canConfirmInvoice(inv: ConfirmableInput): boolean {
  if (inv.status !== 'draft') return false
  if (!inv.released_at) return false
  if (inv.accepted_at) return false
  if (inv.hasOpenQuestion) return false
  return true
}
