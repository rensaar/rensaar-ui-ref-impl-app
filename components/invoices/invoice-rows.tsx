import Link from "next/link";
import type { ReactNode } from "react";
import { Amount, cn, Text } from "@rensaar/ui";
import type { InvoiceView } from "@/application/invoicing/views";
import { formatDate } from "@/lib/format";
import { StatusTag } from "../status-tag";

/**
 * Invoices as a list, for phones. The design system keeps a table at least
 * `table-min-width` (480px) wide and scrolls it sideways below that; on a
 * 360px screen a list reads better. It is built only from the system's parts:
 * the table's row hairline, its type styles, Tag and Amount. From tablet up
 * the same records are a table.
 */
export function InvoiceRows({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <ul
      aria-label={label}
      className="m-0 grid list-none border-t border-divider p-0"
    >
      {children}
    </ul>
  );
}

export function InvoiceRow({
  invoice,
  date,
  leading,
  selected = false,
}: {
  invoice: InvoiceView;
  /** Which date to show: issued or due. */
  date: "issued" | "due";
  /** A control before the row, such as its selection checkbox. */
  leading?: ReactNode;
  selected?: boolean;
}) {
  return (
    <li
      className={cn(
        "flex items-start gap-3 border-b border-ink/8 py-3",
        selected && "bg-accent-100",
      )}
    >
      {leading}
      <div className="grid min-w-0 flex-1 gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <Link href={`/invoices/${invoice.id}`} className="whitespace-nowrap">
            <code>{invoice.id}</code>
          </Link>
          <Text as="span" variant="data-strong" className="whitespace-nowrap">
            <Amount value={invoice.amount} />
          </Text>
        </div>
        <div className="flex items-center justify-between gap-3">
          <Text
            as="span"
            variant="caption"
            tone="muted"
            className="min-w-0 truncate"
          >
            {invoice.client} · {date === "due" ? "due" : "issued"}{" "}
            {formatDate(invoice[date])}
          </Text>
          <StatusTag status={invoice.status} />
        </div>
      </div>
    </li>
  );
}
