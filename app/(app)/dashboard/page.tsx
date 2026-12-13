import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppShellBody, Button, Heading } from "@rensaar/ui";
import { Figures, FiguresSkeleton } from "@/components/figures";
import { PageHeader } from "@/components/page-header";
import { RECENT_COLUMNS, RecentInvoices } from "@/components/recent-invoices";
import { TableSkeleton } from "@/components/table-skeleton";

export const metadata: Metadata = { title: "Dashboard" };

// Two independent reads, each behind its own Suspense boundary: they load in
// parallel and each shows as soon as it is ready (no waterfall).
export default function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        action={
          <Button asChild variant="primary">
            <Link href="/invoices/new">New invoice</Link>
          </Button>
        }
      />
      <AppShellBody className="grid content-start gap-6">
        <section aria-labelledby="figures-heading" className="grid gap-3">
          <Heading level={2} size={5} id="figures-heading">
            This year
          </Heading>
          <Suspense fallback={<FiguresSkeleton />}>
            <Figures />
          </Suspense>
        </section>
        <section aria-labelledby="recent-heading" className="grid gap-3">
          <Heading level={2} size={5} id="recent-heading">
            Recent invoices
          </Heading>
          <Suspense
            fallback={
              <TableSkeleton label="recent invoices" columns={RECENT_COLUMNS} />
            }
          >
            <RecentInvoices />
          </Suspense>
          <p>
            <Link href="/invoices">All invoices</Link>
          </p>
        </section>
      </AppShellBody>
    </>
  );
}
