import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@rensaar/ui";
import { NewInvoiceForm } from "@/components/invoices/new-invoice-form";
import { Page } from "@/components/page";
import { getClientNames } from "@/server/invoicing";

export const metadata: Metadata = { title: "New invoice" };

async function Form() {
  const clients = await getClientNames();
  return <NewInvoiceForm clients={clients} />;
}

export default function NewInvoicePage() {
  return (
    <Page title="New invoice" parent={{ href: "/invoices", label: "Invoices" }}>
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
