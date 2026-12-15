import type { SortKey } from "@/application/invoicing/views";
import { messages } from "@/lib/messages";

const text = messages.invoice;

/** The invoices table's columns, shared with its skeleton. */
export const INVOICE_COLUMNS: {
  key: SortKey;
  label: string;
  numeric?: boolean;
}[] = [
  { key: "id", label: text.name },
  { key: "client", label: text.client },
  { key: "status", label: text.status },
  { key: "due", label: text.due },
  { key: "amount", label: text.amount, numeric: true },
];
