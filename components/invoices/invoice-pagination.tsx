import Link from "next/link";
import type { Route } from "next";
import {
  Icon,
  PageGap,
  PageLink,
  PageNext,
  PagePrevious,
  Pagination,
  pageRange,
} from "@rensaar/ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
      {/* TODO(finding 6): <PagePrevious asChild> once it keeps its child. */}
      {query.page === 1 ? (
        <PagePrevious disabled />
      ) : (
        <PageLink asChild aria-label="Previous page">
          <Link href={href(query.page - 1)}>
            <Icon icon={ChevronLeft} size="iconButton" />
          </Link>
        </PageLink>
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
        <PageLink asChild aria-label="Next page">
          <Link href={href(query.page + 1)}>
            <Icon icon={ChevronRight} size="iconButton" />
          </Link>
        </PageLink>
      )}
    </Pagination>
  );
}
