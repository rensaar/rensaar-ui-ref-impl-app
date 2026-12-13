import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  Amount,
  AppShellBody,
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  Card,
  CardKicker,
  Skeleton,
  Text,
} from "@rensaar/ui";
import { CreatedToast } from "@/components/invoices/created-toast";
import { ReminderDialog } from "@/components/invoices/reminder-dialog";
import { PageHeader } from "@/components/page-header";
import { StatusTag } from "@/components/status-tag";
import { formatDate } from "@/lib/format";
import { getInvoice } from "@/server/invoicing";

export async function generateMetadata({
  params,
}: PageProps<"/invoices/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: id };
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1">
      <dt>
        <Text as="span" variant="data-label" tone="muted">
          {label}
        </Text>
      </dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

async function InvoiceDetail({
  params,
}: {
  params: PageProps<"/invoices/[id]">["params"];
}) {
  const { id } = await params;
  const invoice = await getInvoice(id);
  // An id that doesn't exist (or isn't an invoice number) is a 404, shown by
  // this segment's not-found.tsx inside the shell.
  if (!invoice) notFound();
  return (
    <>
      <PageHeader
        title={invoice.id}
        action={
          invoice.canBeReminded ? (
            <ReminderDialog id={invoice.id} client={invoice.client} />
          ) : null
        }
      />
      <AppShellBody className="grid content-start max-w-desktop gap-4">
        <Breadcrumb>
          <BreadcrumbLink asChild>
            <Link href="/invoices">Invoices</Link>
          </BreadcrumbLink>
          <BreadcrumbPage>{invoice.id}</BreadcrumbPage>
        </Breadcrumb>
        <Card>
          <CardKicker>{invoice.project}</CardKicker>
          <dl className="m-0 mt-3 grid grid-cols-2 gap-4 desktop:grid-cols-3">
            <Fact label="Client">{invoice.client}</Fact>
            <Fact label="Status">
              <StatusTag status={invoice.status} />
            </Fact>
            <Fact label="Amount">
              <Text as="span" variant="data-strong">
                <Amount value={invoice.amount} />
              </Text>
            </Fact>
            <Fact label="Issued">{formatDate(invoice.issued)}</Fact>
            <Fact label="Due">{formatDate(invoice.due)}</Fact>
          </dl>
        </Card>
        <Suspense>
          <CreatedToast id={invoice.id} />
        </Suspense>
      </AppShellBody>
    </>
  );
}

export default function InvoicePage({ params }: PageProps<"/invoices/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <InvoiceDetail params={params} />
    </Suspense>
  );
}

function DetailSkeleton() {
  return (
    <>
      <PageHeader title={<Skeleton variant="text" className="w-1/4" />} />
      <AppShellBody
        className="grid content-start max-w-desktop gap-4"
        aria-busy="true"
      >
        <Skeleton variant="text" className="w-1/3" />
        <Skeleton variant="block" className="h-40" />
      </AppShellBody>
    </>
  );
}
