import type { Invoice, InvoiceId, InvoiceRepository } from "@/domain/invoicing";

/**
 * The repository the reference app runs on: a Map, one per server process,
 * reset on restart. A real app swaps in a database adapter with the same
 * interface; nothing above this file changes.
 */
export class InMemoryInvoiceRepository implements InvoiceRepository {
  readonly #rows: Map<InvoiceId, Invoice>;

  constructor(seed: readonly Invoice[] = []) {
    this.#rows = new Map(seed.map((i) => [i.id, i]));
  }

  async get(id: InvoiceId) {
    return this.#rows.get(id) ?? null;
  }

  async all() {
    return [...this.#rows.values()];
  }

  async save(invoice: Invoice) {
    this.#rows.set(invoice.id, invoice);
  }

  async remove(id: InvoiceId) {
    this.#rows.delete(id);
  }

  async lastId() {
    return [...this.#rows.keys()].sort().at(-1);
  }
}
