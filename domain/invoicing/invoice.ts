import { DomainError } from "./errors";
import type { InvoiceId } from "./invoice-id";
import type { Money } from "./money";

export const INVOICE_STATUSES = ["draft", "sent", "paid", "overdue"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

/** ISO calendar date, `YYYY-MM-DD`. */
export type CalendarDate = string;

/** The invoice entity. Immutable: every change returns a new invoice. */
export interface Invoice {
  readonly id: InvoiceId;
  readonly client: string;
  readonly project: string;
  readonly status: InvoiceStatus;
  readonly issued: CalendarDate;
  readonly due: CalendarDate;
  readonly amount: Money;
}

export interface DraftInput {
  id: InvoiceId;
  client: string;
  project: string;
  amount: Money;
  issued: CalendarDate;
  due: CalendarDate;
}

/** A new invoice always starts as a draft, due on or after its issue date. */
export function draftInvoice(input: DraftInput): Invoice {
  if (!input.client.trim())
    throw new DomainError("missing-client", "An invoice needs a client.");
  if (!input.project.trim())
    throw new DomainError("missing-project", "An invoice needs a project.");
  if (input.due < input.issued) {
    throw new DomainError(
      "due-before-issue",
      "The due date is before the issue date.",
    );
  }
  return { ...input, status: "draft" };
}

/** Only an invoice that was sent (or is overdue) can be paid; paid is final. */
export function canBePaid(invoice: Invoice): boolean {
  return invoice.status === "sent" || invoice.status === "overdue";
}

export function markPaid(invoice: Invoice): Invoice {
  if (!canBePaid(invoice)) {
    throw new DomainError(
      "not-payable",
      invoice.status === "paid"
        ? `${invoice.id} is already paid.`
        : `${invoice.id} is a draft; send it before marking it paid.`,
    );
  }
  return { ...invoice, status: "paid" };
}

/**
 * Only drafts can be deleted. An invoice that has been sent is a tax document:
 * it is cancelled with a credit note, never removed.
 */
export function canBeDeleted(invoice: Invoice): boolean {
  return invoice.status === "draft";
}

/** Reminders go only to invoices the client still owes. */
export function canBeReminded(invoice: Invoice): boolean {
  return invoice.status === "sent" || invoice.status === "overdue";
}
