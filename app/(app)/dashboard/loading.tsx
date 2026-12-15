import { Skeleton } from "@rensaar/ui";
import { FiguresSkeleton } from "@/components/figures";
import { NewInvoiceButton } from "@/components/invoices/new-invoice-button";
import { Page } from "@/components/page";
import { RECENT_COLUMNS } from "@/components/recent-invoices";
import { TableSkeleton } from "@/components/table-skeleton";
import { messages } from "@/lib/messages";

// Shown at once on navigation to the dashboard, while its page loads: the
// same frame as the page, so nothing jumps when it arrives.
export default function Loading() {
  return (
    <Page title={messages.nav.dashboard} action={<NewInvoiceButton />} busy>
      <div className="grid gap-3">
        <Skeleton variant="text" className="w-1/4" />
        <FiguresSkeleton />
      </div>
      <div className="grid gap-3">
        <Skeleton variant="text" className="w-1/4" />
        <TableSkeleton
          label={messages.dashboard.recent.loading}
          columns={RECENT_COLUMNS}
        />
      </div>
    </Page>
  );
}
