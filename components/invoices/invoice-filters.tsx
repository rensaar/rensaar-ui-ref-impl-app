"use client";

import { useRouter } from "next/navigation";
import type { Route } from "next";
import { Field, Pill, PillGroup, Select } from "@rensaar/ui";
import { INVOICE_STATUSES } from "@/domain/invoicing";
import type {
  InvoiceQuery,
  SortKey,
  SortOrder,
} from "@/application/invoicing/views";
import { statusLabel } from "@/lib/format";
import { messages } from "@/lib/messages";
import { invoiceSearch } from "@/lib/search";

const text = messages.invoices.filters;

const SORTS: { value: `${SortKey}:${SortOrder}`; label: string }[] = [
  { value: "due:descending", label: text.dueLatest },
  { value: "due:ascending", label: text.dueEarliest },
  { value: "amount:descending", label: text.amountLargest },
  { value: "amount:ascending", label: text.amountSmallest },
  { value: "client:ascending", label: text.clientAToZ },
  { value: "id:descending", label: text.numberNewest },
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
    <div className="grid gap-4">
      <PillGroup aria-label={text.status}>
        {(["all", ...INVOICE_STATUSES] as const).map((status) => (
          <Pill
            key={status}
            pressed={query.status === status}
            onPressedChange={() => go({ ...query, status, page: 1 })}
          >
            {status === "all" ? text.all : statusLabel[status]}
          </Pill>
        ))}
      </PillGroup>
      <Field label={text.sortBy} className="tablet:hidden">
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
