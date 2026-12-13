import {
  canBeDeleted,
  canBePaid,
  canBeReminded,
  isInvoiceId,
  sum,
  type Invoice,
  type InvoiceRepository,
} from "@/domain/invoicing";
import {
  PAGE_SIZE,
  toView,
  type InvoicePage,
  type InvoiceQuery,
  type InvoiceView,
  type Summary,
} from "./views";

// Reads. They return views, never entities, so nothing outside the
// application layer can change an invoice except through a command.

const rules = { canBePaid, canBeDeleted, canBeReminded };

function compare(a: InvoiceView, b: InvoiceView, q: InvoiceQuery): number {
  const x = a[q.sort];
  const y = b[q.sort];
  return (x < y ? -1 : x > y ? 1 : 0) * (q.order === "ascending" ? 1 : -1);
}

export async function pageOfInvoices(
  repo: InvoiceRepository,
  q: InvoiceQuery,
): Promise<InvoicePage> {
  const all = (await repo.all())
    .filter((i) => q.status === "all" || i.status === q.status)
    .map((i) => toView(i, rules))
    .sort((a, b) => compare(a, b, q));
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, q.page), pages);
  return {
    rows: all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    page,
    pages,
    total: all.length,
  };
}

export async function invoiceById(
  repo: InvoiceRepository,
  id: string,
): Promise<InvoiceView | null> {
  if (!isInvoiceId(id)) return null;
  const found = await repo.get(id);
  return found ? toView(found, rules) : null;
}

export async function summary(repo: InvoiceRepository): Promise<Summary> {
  const issued = (await repo.all()).filter((i) => i.status !== "draft");
  const amounts = (list: Invoice[]) => list.map((i) => i.amount);
  const paid = issued.filter((i) => i.status === "paid");
  const overdue = issued.filter((i) => i.status === "overdue");
  return {
    billed: sum(amounts(issued)),
    received: sum(amounts(paid)),
    outstanding: sum(amounts(issued)) - sum(amounts(paid)),
    overdue: sum(amounts(overdue)),
    overdueCount: overdue.length,
  };
}

export async function recentInvoices(
  repo: InvoiceRepository,
  count: number,
): Promise<InvoiceView[]> {
  return [...(await repo.all())]
    .sort((a, b) => (a.issued < b.issued ? 1 : a.issued > b.issued ? -1 : 0))
    .slice(0, count)
    .map((i) => toView(i, rules));
}

export async function clientNames(repo: InvoiceRepository): Promise<string[]> {
  return [...new Set((await repo.all()).map((i) => i.client))].sort();
}
