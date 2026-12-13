import { AppShellBody, Skeleton } from "@rensaar/ui";
import { FiguresSkeleton } from "@/components/figures";
import { PageHeader } from "@/components/page-header";
import { RECENT_COLUMNS } from "@/components/recent-invoices";
import { TableSkeleton } from "@/components/table-skeleton";

// Shown at once on navigation to the dashboard, while its page loads: the
// same frame as the page, so nothing jumps when it arrives.
export default function Loading() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <AppShellBody className="grid content-start gap-6" aria-busy="true">
        <Skeleton variant="text" className="w-1/4" />
        <FiguresSkeleton />
        <TableSkeleton label="recent invoices" columns={RECENT_COLUMNS} />
      </AppShellBody>
    </>
  );
}
