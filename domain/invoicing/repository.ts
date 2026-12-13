import type { Invoice } from "./invoice";
import type { InvoiceId } from "./invoice-id";

/** Where invoices are kept. The domain says what it needs; infrastructure provides it. */
export interface InvoiceRepository {
  get(id: InvoiceId): Promise<Invoice | null>;
  all(): Promise<readonly Invoice[]>;
  save(invoice: Invoice): Promise<void>;
  remove(id: InvoiceId): Promise<void>;
  lastId(): Promise<InvoiceId | undefined>;
}
