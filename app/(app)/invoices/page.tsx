import type { Metadata } from "next";
import { Suspense } from "react";
import { INVOICE_COLUMNS } from "@/components/invoices/columns";
import { InvoiceFilters } from "@/components/invoices/invoice-filters";
import { InvoicePagination } from "@/components/invoices/invoice-pagination";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { NewInvoiceButton } from "@/components/invoices/new-invoice-button";
import { Page } from "@/components/page";
import { TableSkeleton } from "@/components/table-skeleton";
import { messages } from "@/lib/messages";
import { parseInvoiceQuery } from "@/lib/search";
import { maybeFail } from "@/server/faults";
import { getInvoicePage } from "@/server/invoicing";

const title = messages.nav.invoices;

export const metadata: Metadata = { title };

const COLUMNS = ["", ...INVOICE_COLUMNS.map((c) => c.label)];

async function InvoiceList({
  searchParams,
}: {
  searchParams: PageProps<"/invoices">["searchParams"];
}) {
  const params = await searchParams;
  const query = parseInvoiceQuery(params);
  const page = await getInvoicePage(query);
  // After the read, so the read is cached before an injected fault throws.
  maybeFail(typeof params.fault === "string" ? params.fault : undefined);
  const shown = { ...query, page: page.page };
  return (
    <>
      <InvoiceFilters query={shown} />
      <InvoiceTable
        rows={page.rows}
        query={shown}
        pagination={<InvoicePagination query={shown} page={page} />}
      />
    </>
  );
}

// The URL holds the table's state (status, sort, page). Reading it makes the
// list dynamic, so it streams behind a Suspense boundary while the header and
// shell are sent at once.
export default function InvoicesPage({ searchParams }: PageProps<"/invoices">) {
  return (
    <Page title={title} action={<NewInvoiceButton />}>
      <Suspense
        fallback={
          <TableSkeleton
            label={messages.invoices.loading}
            columns={COLUMNS}
            rows={10}
          />
        }
      >
        <InvoiceList searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}
