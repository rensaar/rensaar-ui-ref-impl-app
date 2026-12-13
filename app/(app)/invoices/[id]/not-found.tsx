import Link from "next/link";
import { AppShellBody, Button, EmptyState } from "@rensaar/ui";
import { FileQuestion } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export default function InvoiceNotFound() {
  return (
    <>
      <PageHeader title="Invoice not found" />
      <AppShellBody>
        <EmptyState
          icon={FileQuestion}
          titleLevel={2}
          title="No invoice with that number"
          description="It may have been deleted as a draft, or the number is mistyped."
          action={
            <Button asChild>
              <Link href="/invoices">All invoices</Link>
            </Button>
          }
        />
      </AppShellBody>
    </>
  );
}
