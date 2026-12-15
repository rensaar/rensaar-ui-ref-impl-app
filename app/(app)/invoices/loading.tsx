import { NewInvoiceButton } from "@/components/invoices/new-invoice-button";
import { Page } from "@/components/page";
import { TableSkeleton } from "@/components/table-skeleton";

export default function Loading() {
  return (
    <Page title="Invoices" action={<NewInvoiceButton />}>
      <TableSkeleton
        label="invoices"
        columns={["", "Invoice", "Client", "Status", "Due", "Amount"]}
        rows={10}
      />
    </Page>
  );
}
