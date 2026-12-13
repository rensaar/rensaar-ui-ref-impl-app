import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShellBody, Skeleton } from "@rensaar/ui";
import { NewInvoiceForm } from "@/components/invoices/new-invoice-form";
import { PageHeader } from "@/components/page-header";
import { getClientNames } from "@/server/invoicing";

export const metadata: Metadata = { title: "New invoice" };

async function Form() {
  const clients = await getClientNames();
  return <NewInvoiceForm clients={clients} />;
}

export default function NewInvoicePage() {
  return (
    <>
      <PageHeader title="New invoice" />
      <AppShellBody>
        <Suspense
          fallback={<Skeleton variant="block" className="h-80 max-w-tablet" />}
        >
          <Form />
        </Suspense>
      </AppShellBody>
    </>
  );
}
