import { NewInvoiceButton } from "@/components/invoices/new-invoice-button";
import { Page } from "@/components/page";
import { INVOICE_COLUMNS } from "@/components/invoices/columns";
import { TableSkeleton } from "@/components/table-skeleton";
import { messages } from "@/lib/messages";

export default function Loading() {
  return (
    <Page title={messages.nav.invoices} action={<NewInvoiceButton />}>
      <TableSkeleton
        label={messages.invoices.loading}
        columns={["", ...INVOICE_COLUMNS.map((c) => c.label)]}
        rows={10}
      />
    </Page>
  );
}
