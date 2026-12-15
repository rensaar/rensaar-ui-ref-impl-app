import {
  toRupees,
  type Invoice,
  type InvoiceId,
  type InvoiceStatus,
  type Refusal,
} from "@/domain/invoicing";

// What the UI gets: plain, serialisable data. Money becomes rupees here, at
// the edge; the domain keeps paise.

export interface InvoiceView {
  id: string;
  client: string;
  project: string;
  status: InvoiceStatus;
  issued: string;
  due: string;
  amount: number;
  canBePaid: boolean;
  canBeDeleted: boolean;
  canBeReminded: boolean;
}

export function toView(
  i: Invoice,
  rules: {
    canBePaid: (i: Invoice) => boolean;
    canBeDeleted: (i: Invoice) => boolean;
    canBeReminded: (i: Invoice) => boolean;
  },
): InvoiceView {
  return {
    id: i.id,
    client: i.client,
    project: i.project,
    status: i.status,
    issued: i.issued,
    due: i.due,
    amount: toRupees(i.amount),
    canBePaid: rules.canBePaid(i),
    canBeDeleted: rules.canBeDeleted(i),
    canBeReminded: rules.canBeReminded(i),
  };
}

export const SORT_KEYS = ["id", "client", "status", "due", "amount"] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export type SortOrder = "ascending" | "descending";

export interface InvoiceQuery {
  status: InvoiceStatus | "all";
  sort: SortKey;
  order: SortOrder;
  page: number;
}

export interface InvoicePage {
  rows: InvoiceView[];
  page: number;
  pages: number;
  total: number;
}

export interface Summary {
  billed: number;
  received: number;
  outstanding: number;
  overdue: number;
  overdueCount: number;
}

/** What a bulk command did: which ids changed, and why the others didn't. */
export interface BulkResult {
  done: InvoiceId[];
  refused: { id: string; reason: Refusal }[];
}

export const PAGE_SIZE = 10;
