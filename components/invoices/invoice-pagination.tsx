import Link from "next/link";
import type { Route } from "next";
import { PageNext, PagePrevious, PageSummary, Pagination } from "@rensaar/ui";
import {
  PAGE_SIZE,
  type InvoicePage,
  type InvoiceQuery,
} from "@/application/invoicing/views";
import { fill, messages } from "@/lib/messages";
import { invoiceSearch } from "@/lib/search";

const text = messages.invoices.pages;

/** Real links: pages work without JavaScript and can be opened in a new tab. */
export function InvoicePagination({
  query,
  page: { rows, page, pages, total },
}: {
  query: InvoiceQuery;
  page: InvoicePage;
}) {
  const first = (page - 1) * PAGE_SIZE + 1;
  const href = (to: number) =>
    `/invoices${invoiceSearch({ ...query, page: to })}` as Route;
  return (
    <Pagination label={text.label}>
      <PageSummary>
        {fill(text.showing, { first, last: first + rows.length - 1, total })}
      </PageSummary>
      {page === 1 ? (
        <PagePrevious disabled />
      ) : (
        <PagePrevious asChild>
          <Link href={href(page - 1)} />
        </PagePrevious>
      )}
      {page === pages ? (
        <PageNext disabled />
      ) : (
        <PageNext asChild>
          <Link href={href(page + 1)} />
        </PageNext>
      )}
    </Pagination>
  );
}
