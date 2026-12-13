import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppShellBody, Button } from "@rensaar/ui";
import { InvoiceFilters } from "@/components/invoices/invoice-filters";
import { InvoicePagination } from "@/components/invoices/invoice-pagination";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { PageHeader } from "@/components/page-header";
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
      <InvoiceTable rows={page.rows} query={shown} />
      <InvoicePagination query={shown} pages={page.pages} />
    </>
  );
}

// The URL holds the table's state (status, sort, page). Reading it makes the
// list dynamic, so it streams behind a Suspense boundary while the header and
// shell are sent at once.
export default function InvoicesPage({ searchParams }: PageProps<"/invoices">) {
  return (
    <>
      <PageHeader
        title="Invoices"
        action={
          <Button asChild variant="primary">
            <Link href="/invoices/new">New invoice</Link>
          </Button>
        }
      />
      <AppShellBody className="grid content-start gap-4">
        <Suspense
          fallback={
            <TableSkeleton label="invoices" columns={COLUMNS} rows={10} />
          }
        >
          <InvoiceList searchParams={searchParams} />
        </Suspense>
      </AppShellBody>
    </>
  );
}
