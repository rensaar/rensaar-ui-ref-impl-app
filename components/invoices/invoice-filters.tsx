"use client";

import { useRouter } from "next/navigation";
import type { Route } from "next";
import { Field, Segment, SegmentedControl, Select } from "@rensaar/ui";
import { INVOICE_STATUSES } from "@/domain/invoicing";
import type {
  InvoiceQuery,
  SortKey,
  SortOrder,
} from "@/application/invoicing/views";
import { statusLabel } from "@/lib/format";
import { invoiceSearch } from "@/lib/search";

const SORTS: { value: `${SortKey}:${SortOrder}`; label: string }[] = [
  { value: "due:descending", label: "Due date, latest first" },
  { value: "due:ascending", label: "Due date, earliest first" },
  { value: "amount:descending", label: "Amount, largest first" },
  { value: "amount:ascending", label: "Amount, smallest first" },
  { value: "client:ascending", label: "Client, A to Z" },
  { value: "id:descending", label: "Invoice number, newest first" },
];

/**
 * The status filter, and on mobile the sort order (the table's sort headers
 * for hidden columns aren't there). Both write the URL, so the view can be
 * shared and reloaded.
 */
export function InvoiceFilters({ query }: { query: InvoiceQuery }) {
  const router = useRouter();
  const go = (next: InvoiceQuery) =>
    router.push(`/invoices${invoiceSearch(next)}` as Route, { scroll: false });
  const sort = `${query.sort}:${query.order}`;
  return (
    <div className="flex flex-wrap items-end gap-4">
      <SegmentedControl
        label="Status"
        name="status"
        value={query.status}
        onValueChange={(status) =>
          go({ ...query, status: status as InvoiceQuery["status"], page: 1 })
        }
      >
        <Segment value="all">All</Segment>
        {INVOICE_STATUSES.map((s) => (
          <Segment key={s} value={s}>
            {statusLabel[s]}
          </Segment>
        ))}
      </SegmentedControl>
      <Field label="Sort by" className="w-full tablet:hidden">
        <Select
          value={SORTS.some((o) => o.value === sort) ? sort : "due:descending"}
          onChange={(e) => {
            const [key, order] = e.target.value.split(":") as [
              SortKey,
              SortOrder,
            ];
            go({ ...query, sort: key, order, page: 1 });
          }}
        >
          {SORTS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}
