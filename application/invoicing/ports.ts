import type { InvoiceRepository } from "@/domain/invoicing";

export interface ReminderNotifier {
  send(to: string, subject: string, body: string): Promise<void>;
}

/** Everything a use case may touch from the outside world. */
export interface InvoicingDeps {
  invoices: InvoiceRepository;
  notifier: ReminderNotifier;
  /** Today, as `YYYY-MM-DD` (a port, so tests can fix the date). */
  today: () => string;
}
