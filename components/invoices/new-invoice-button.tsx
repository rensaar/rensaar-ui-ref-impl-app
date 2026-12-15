import Link from "next/link";
import { Button } from "@rensaar/ui";
import { messages } from "@/lib/messages";

/**
 * The main action of the dashboard and the invoices list. Each page and its
 * loading.tsx show it, so the header doesn't move when the page arrives.
 */
export function NewInvoiceButton() {
  return (
    <Button asChild variant="primary">
      <Link href="/invoices/new">{messages.nav.newInvoice}</Link>
    </Button>
  );
}
