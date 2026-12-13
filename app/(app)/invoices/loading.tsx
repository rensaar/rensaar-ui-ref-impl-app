import { AppShellBody } from "@rensaar/ui";
import { PageHeader } from "@/components/page-header";
import { TableSkeleton } from "@/components/table-skeleton";

export default function Loading() {
  return (
    <>
      <PageHeader title="Invoices" />
      <AppShellBody className="grid content-start gap-4">
        <TableSkeleton
          label="invoices"
          columns={["", "Invoice", "Client", "Status", "Due", "Amount"]}
          rows={10}
        />
      </AppShellBody>
    </>
  );
}
