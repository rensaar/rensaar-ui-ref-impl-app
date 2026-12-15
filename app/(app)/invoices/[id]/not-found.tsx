import Link from "next/link";
import {
  AppShellBody,
  AppShellHeader,
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  Button,
  NoResultsArt,
  SystemPage,
} from "@rensaar/ui";
import { messages } from "@/lib/messages";

const text = messages.invoice;

// Inside the app the shell stays around the message.
export default function InvoiceNotFound() {
  return (
    <>
      <AppShellHeader>
        <Breadcrumb>
          <BreadcrumbLink asChild>
            <Link href="/invoices">{messages.nav.invoices}</Link>
          </BreadcrumbLink>
          <BreadcrumbPage>{text.notFoundShort}</BreadcrumbPage>
        </Breadcrumb>
      </AppShellHeader>
      <AppShellBody className="grid">
        <SystemPage
          className="min-h-full"
          art={<NoResultsArt />}
          code="404"
          title={text.notFound}
          actions={
            <Button asChild variant="primary">
              <Link href="/invoices">{messages.nav.allInvoices}</Link>
            </Button>
          }
        >
          {text.notFoundDetail}
        </SystemPage>
      </AppShellBody>
    </>
  );
}
