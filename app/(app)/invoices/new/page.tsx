import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@rensaar/ui";
import { NewInvoiceForm } from "@/components/invoices/new-invoice-form";
import { Page } from "@/components/page";
import { messages } from "@/lib/messages";
import { getClientNames } from "@/server/invoicing";

const nav = messages.nav;

export const metadata: Metadata = { title: nav.newInvoice };

async function Form() {
  const clients = await getClientNames();
  return <NewInvoiceForm clients={clients} />;
}

export default function NewInvoicePage() {
  return (
    <Page
      title={nav.newInvoice}
      parent={{ href: "/invoices", label: nav.invoices }}
    >
      <Suspense fallback={<FormSkeleton />}>
        <Form />
      </Suspense>
    </Page>
  );
}

/** The first step's shape: the stepper, three fields and a button. */
function FormSkeleton() {
  return (
    <div className="grid max-w-tablet gap-6" aria-busy="true">
      <Skeleton className="h-10" />
      <Skeleton className="h-16" />
      <Skeleton className="h-16" />
      <Skeleton className="h-24" />
      <Skeleton className="h-10 w-20" />
    </div>
  );
}
