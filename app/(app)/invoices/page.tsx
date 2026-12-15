import type { Metadata } from "next";
import { Suspense } from "react";
import { InvoiceFilters } from "@/components/invoices/invoice-filters";
import { InvoicePagination } from "@/components/invoices/invoice-pagination";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { NewInvoiceButton } from "@/components/invoices/new-invoice-button";
import { Page } from "@/components/page";
import { TableSkeleton } from "@/components/table-skeleton";
import { parseInvoiceQuery } from "@/lib/search";
import { maybeFail } from "@/server/faults";
import { getInvoicePage } from "@/server/invoicing";

export const metadata: Metadata = { title: "Invoices" };

const COLUMNS = ["", "Invoice", "Client", "Status", "Due", "Amount"];

async function InvoiceList({
  searchParams,
}: {
  searchParams: PageProps<"/invoices">["searchParams"];
}) {
  const params = await searchParams;
  maybeFail(typeof params.fault === "string" ? params.fault : undefined);
  const query = parseInvoiceQuery(params);
  const page = await getInvoicePage(query);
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
    <Page title="Invoices" action={<NewInvoiceButton />}>
      <Suspense
        fallback={
          <TableSkeleton label="invoices" columns={COLUMNS} rows={10} />
        }
      >
        <InvoiceList searchParams={searchParams} />
      </Suspense>
    </Page>
  );
}
