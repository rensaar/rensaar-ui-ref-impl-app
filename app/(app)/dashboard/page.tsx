import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Heading } from "@rensaar/ui";
import { Figures, FiguresSkeleton } from "@/components/figures";
import { NewInvoiceButton } from "@/components/invoices/new-invoice-button";
import { Page } from "@/components/page";
import { RECENT_COLUMNS, RecentInvoices } from "@/components/recent-invoices";
import { TableSkeleton } from "@/components/table-skeleton";
import { messages } from "@/lib/messages";

const text = messages.dashboard;
const title = messages.nav.dashboard;

export const metadata: Metadata = { title };

// Two independent reads, each behind its own Suspense boundary: they load in
// parallel and each shows as soon as it is ready (no waterfall).
export default function DashboardPage() {
  return (
    <Page title={title} action={<NewInvoiceButton />}>
      <section aria-labelledby="figures-heading" className="grid gap-3">
        <Heading level={2} size={4} id="figures-heading">
          {text.figures.title}
        </Heading>
        <Suspense fallback={<FiguresSkeleton />}>
          <Figures />
        </Suspense>
      </section>
      <section aria-labelledby="recent-heading" className="grid gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <Heading level={2} size={4} id="recent-heading">
            {text.recent.title}
          </Heading>
          <Link href="/invoices" className="touch-area font-medium">
            {messages.nav.allInvoices}
          </Link>
        </div>
        <Suspense
          fallback={
            <TableSkeleton
              label={text.recent.loading}
              columns={RECENT_COLUMNS}
            />
          }
        >
          <RecentInvoices />
        </Suspense>
      </section>
    </Page>
  );
}
