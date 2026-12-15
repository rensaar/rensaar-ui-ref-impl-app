import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import {
  Amount,
  Card,
  CardBody,
  DescriptionDetails,
  DescriptionItem,
  DescriptionList,
  DescriptionTerm,
  Skeleton,
} from "@rensaar/ui";
import { CreatedToast } from "@/components/invoices/created-toast";
import { ReminderDialog } from "@/components/invoices/reminder-dialog";
import { Page } from "@/components/page";
import { StatusBadge } from "@/components/status-badge";
import { formatDate } from "@/lib/format";
import { messages } from "@/lib/messages";
import { getInvoice } from "@/server/invoicing";

const text = messages.invoice;
const PARENT = { href: "/invoices", label: messages.nav.invoices } as const;

export async function generateMetadata({
  params,
}: PageProps<"/invoices/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: id };
}

/** The invoice's facts; the skeleton shows the same card while they load. */
function Facts({ facts }: { facts: readonly [string, ReactNode][] }) {
  return (
    <Card className="max-w-prose">
      <CardBody>
        <DescriptionList>
          {facts.map(([label, value]) => (
            <DescriptionItem key={label}>
              <DescriptionTerm>{label}</DescriptionTerm>
              <DescriptionDetails numeric={label === text.amount}>
                {value}
              </DescriptionDetails>
            </DescriptionItem>
          ))}
        </DescriptionList>
      </CardBody>
    </Card>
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
    <Page
      title={invoice.id}
      description={invoice.project}
      parent={PARENT}
      badge={<StatusBadge status={invoice.status} />}
      action={
        invoice.canBeReminded ? (
          <ReminderDialog id={invoice.id} client={invoice.client} />
        ) : null
      }
    >
      <Facts
        facts={[
          [text.client, invoice.client],
          [text.amount, <Amount key="amount" value={invoice.amount} />],
          [text.issued, formatDate(invoice.issued)],
          [text.due, formatDate(invoice.due)],
        ]}
      />
      <Suspense>
        <CreatedToast id={invoice.id} />
      </Suspense>
    </Page>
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
  const value = <Skeleton variant="text" className="w-1/2" />;
  return (
    <Page
      title={<Skeleton variant="text" className="w-32" />}
      description={<Skeleton variant="text" className="w-1/4" />}
      parent={PARENT}
      busy
    >
      <Facts
        facts={[
          [text.client, value],
          [text.amount, value],
          [text.issued, value],
          [text.due, value],
        ]}
      />
    </Page>
  );
}
