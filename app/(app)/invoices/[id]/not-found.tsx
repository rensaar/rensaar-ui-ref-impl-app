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

// Inside the app the shell stays around the message.
export default function InvoiceNotFound() {
  return (
    <>
      <AppShellHeader>
        <Breadcrumb>
          <BreadcrumbLink asChild>
            <Link href="/invoices">Invoices</Link>
          </BreadcrumbLink>
          <BreadcrumbPage>Not found</BreadcrumbPage>
        </Breadcrumb>
      </AppShellHeader>
      <AppShellBody className="grid">
        <SystemPage
          className="min-h-full"
          art={<NoResultsArt />}
          code="404"
          title="Invoice not found"
          actions={
            <Button asChild variant="primary">
              <Link href="/invoices">All invoices</Link>
            </Button>
          }
        >
          No invoice has that number. It may have been deleted as a draft, or
          the number is mistyped.
        </SystemPage>
      </AppShellBody>
    </>
  );
}
