import { INVOICE_STATUSES, type InvoiceStatus } from "@/domain/invoicing";
import {
  SORT_KEYS,
  type InvoiceQuery,
  type SortKey,
} from "@/application/invoicing/views";

type Params = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) =>
  Array.isArray(v) ? v[0] : v;

/** The table's state lives in the URL; anything unexpected falls back. */
export function parseInvoiceQuery(params: Params): InvoiceQuery {
  const status = first(params.status);
  const sort = first(params.sort);
  const order = first(params.order);
  const page = Number(first(params.page));
  return {
    status: INVOICE_STATUSES.includes(status as InvoiceStatus)
      ? (status as InvoiceStatus)
      : "all",
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : "due",
    order: order === "ascending" ? "ascending" : "descending",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** The query string for a query, leaving defaults out. */
export function invoiceSearch(query: InvoiceQuery): string {
  const p = new URLSearchParams();
  if (query.status !== "all") p.set("status", query.status);
  if (query.sort !== "due") p.set("sort", query.sort);
  if (query.order !== "descending") p.set("order", query.order);
  if (query.page !== 1) p.set("page", String(query.page));
  const s = p.toString();
  return s ? `?${s}` : "";
}
