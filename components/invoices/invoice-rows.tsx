import Link from "next/link";
import type { ReactNode } from "react";
import { Amount, RecordLink, RecordListItem } from "@rensaar/ui";
import type { InvoiceView } from "@/application/invoicing/views";
import { formatDate } from "@/lib/format";
import { fill, messages } from "@/lib/messages";
import { StatusBadge } from "../status-badge";

/**
 * An invoice as a record in the design system's Record list, for phones: its
 * ID and status, then the client, the amount and a date. Put these in a
 * `RecordList`; from tablet up the same invoices are a table.
 */
export function InvoiceRecord({
  invoice,
  date,
  select,
  selected = false,
}: {
  invoice: InvoiceView;
  /** Which date to show: issued or due. */
  date: "issued" | "due";
  /** A `RecordSelect`, when invoices can be chosen. */
  select?: ReactNode;
  selected?: boolean;
}) {
  return (
    <RecordListItem
      selected={selected}
      select={select}
      title={
        <RecordLink asChild>
          <Link href={`/invoices/${invoice.id}`}>{invoice.id}</Link>
        </RecordLink>
      }
      status={<StatusBadge status={invoice.status} />}
      meta={[
        invoice.client,
        <Amount key="amount" value={invoice.amount} />,
        fill(
          date === "due" ? messages.invoice.dueOn : messages.invoice.issuedOn,
          {
            date: formatDate(invoice[date]),
          },
        ),
      ]}
    />
  );
}
