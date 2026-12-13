import Link from "next/link";
import type { ReactNode } from "react";
import { Amount, RecordLink, RecordListItem } from "@rensaar/ui";
import type { InvoiceView } from "@/application/invoicing/views";
import { formatDate } from "@/lib/format";
import { StatusTag } from "../status-tag";

/**
 * An invoice as a record in the design system's Record list (1.10), for
 * phones: its ID and amount, then the client, a date and its status. Put
 * these in a `RecordList`; from tablet up the same invoices are a table.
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
          <Link href={`/invoices/${invoice.id}`}>
            <code>{invoice.id}</code>
          </Link>
        </RecordLink>
      }
      figure={<Amount value={invoice.amount} strong />}
      meta={`${invoice.client} · ${date === "due" ? "due" : "issued"} ${formatDate(invoice[date])}`}
      status={<StatusTag status={invoice.status} />}
    />
  );
}
