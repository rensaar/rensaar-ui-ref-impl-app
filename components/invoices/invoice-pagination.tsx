import Link from "next/link";
import type { Route } from "next";
import {
  PageGap,
  PageLink,
  PageNext,
  PagePrevious,
  Pagination,
  pageRange,
} from "@rensaar/ui";
import type { InvoiceQuery } from "@/application/invoicing/views";
import { invoiceSearch } from "@/lib/search";

/** Real links: pages work without JavaScript and can be opened in a new tab. */
export function InvoicePagination({
  query,
  pages,
}: {
  query: InvoiceQuery;
  pages: number;
}) {
  if (pages <= 1) return null;
  const href = (page: number) =>
    `/invoices${invoiceSearch({ ...query, page })}` as Route;
  return (
    <Pagination label="Invoice pages">
      {query.page === 1 ? (
        <PagePrevious disabled />
      ) : (
        <PagePrevious asChild>
          <Link href={href(query.page - 1)} />
        </PagePrevious>
      )}
      {pageRange(query.page, pages).map((p, i) =>
        p === "gap" ? (
          <PageGap key={`gap-${String(i)}`} />
        ) : (
          <PageLink key={p} asChild current={p === query.page}>
            <Link href={href(p)}>{p}</Link>
          </PageLink>
        ),
      )}
      {query.page === pages ? (
        <PageNext disabled />
      ) : (
        <PageNext asChild>
          <Link href={href(query.page + 1)} />
        </PageNext>
      )}
    </Pagination>
  );
}
