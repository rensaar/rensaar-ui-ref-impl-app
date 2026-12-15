"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { type ReactNode, useOptimistic, useState, useTransition } from "react";
import {
  Amount,
  BulkBar,
  BulkBarAction,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Icon,
  NumCell,
  RecordList,
  RecordSelect,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSelectCell,
  TableSortHeader,
  TableWrap,
  Toast,
} from "@rensaar/ui";
import { CircleCheck, FileSearch, FileText, Trash2 } from "lucide-react";
import type {
  InvoiceQuery,
  InvoiceView,
  SortKey,
} from "@/application/invoicing/views";
import {
  deleteInvoiceDrafts,
  markInvoicesPaid,
  type BulkActionResult,
} from "@/app/(app)/invoices/actions";
import { formatDate, statusLabel } from "@/lib/format";
import { invoiceSearch } from "@/lib/search";
import { StatusBadge } from "../status-badge";
import { InvoiceRecord } from "./invoice-rows";

type Change = { kind: "paid" | "deleted"; ids: string[] };

function applyChange(rows: InvoiceView[], change: Change): InvoiceView[] {
  if (change.kind === "deleted")
    return rows.filter((r) => !change.ids.includes(r.id));
  return rows.map((r) =>
    change.ids.includes(r.id) && r.canBePaid
      ? { ...r, status: "paid", canBePaid: false, canBeReminded: false }
      : r,
  );
}

interface Outcome {
  tone: "success" | "warning";
  text: string;
  /** What was not changed, and why. */
  detail?: string;
}

function summarise(verb: string, result: BulkActionResult): Outcome {
  const done = result.done.length;
  const refused = result.refused.filter((r) => r.id);
  const text = `${String(done)} ${done === 1 ? "invoice" : "invoices"} ${verb}`;
  if (!refused.length) return { tone: "success", text };
  return {
    tone: "warning",
    text,
    detail: `${String(refused.length)} not changed. ${refused[0]!.reason}`,
  };
}

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: "id", label: "Invoice" },
  { key: "client", label: "Client" },
  { key: "status", label: "Status" },
  { key: "due", label: "Due" },
  { key: "amount", label: "Amount", numeric: true },
];

/** How many of the chosen invoices an action will change, if not all. */
function Only({ count, of }: { count: number; of: number }) {
  if (count === 0 || count === of) return null;
  return <span className="hidden tablet:inline">({count})</span>;
}

/**
 * The invoices table: sorting (in the URL), selection, and bulk actions that
 * show at once (useOptimistic) while the Server Action runs. Which rows an
 * action may touch is the domain's call: the view carries canBePaid and
 * canBeDeleted, and the server enforces them again.
 */
export function InvoiceTable({
  rows,
  query,
  pagination,
}: {
  rows: InvoiceView[];
  query: InvoiceQuery;
  /** The page links: in the table's footer, or under the list on a phone. */
  pagination: ReactNode;
}) {
  const router = useRouter();
  const [chosen, setChosen] = useState<string[]>([]);
  const [optimistic, change] = useOptimistic(rows, applyChange);
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<(Outcome & { key: number }) | null>(null);
  const [confirming, setConfirming] = useState(false);

  const all = optimistic.length > 0 && chosen.length === optimistic.length;
  const chosenRows = optimistic.filter((r) => chosen.includes(r.id));
  const payable = chosenRows.filter((r) => r.canBePaid).length;
  const deletable = chosenRows.filter((r) => r.canBeDeleted).length;

  const toggle = (id: string) => (on: boolean) =>
    setChosen((c) => (on ? [...c, id] : c.filter((x) => x !== id)));

  function sortBy(key: SortKey) {
    const order =
      query.sort === key && query.order === "ascending"
        ? "descending"
        : "ascending";
    router.push(
      `/invoices${invoiceSearch({ ...query, sort: key, order, page: 1 })}` as Route,
      {
        scroll: false,
      },
    );
  }

  function run(
    kind: Change["kind"],
    action: (ids: string[]) => Promise<BulkActionResult>,
  ) {
    const ids = chosen;
    startTransition(async () => {
      change({ kind, ids });
      const result = await action(ids);
      setChosen([]);
      setToast({
        ...summarise(kind === "paid" ? "marked paid" : "deleted", result),
        key: Date.now(),
      });
    });
  }

  if (optimistic.length === 0) {
    return query.status === "all" ? (
      <EmptyState
        icon={FileText}
        titleLevel={2}
        title="No invoices yet"
        description="Create the first one. It is saved as a draft until you send it."
        action={
          <Button asChild variant="primary">
            <Link href="/invoices/new">New invoice</Link>
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={FileSearch}
        titleLevel={2}
        title={`No ${statusLabel[query.status].toLowerCase()} invoices`}
        description="No invoice has this status. Clear the filter to see the rest."
        action={
          <Button asChild>
            <Link
              href={
                `/invoices${invoiceSearch({ ...query, status: "all", page: 1 })}` as Route
              }
            >
              Clear filter
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid gap-4" aria-busy={pending || undefined}>
      {/* Phones: a Record list. Tablet and up: the table. */}
      <div className="grid gap-3 tablet:hidden">
        <Checkbox
          checked={all}
          indeterminate={chosen.length > 0 && !all}
          onCheckedChange={(on) =>
            setChosen(on ? optimistic.map((r) => r.id) : [])
          }
        >
          Select all on this page
        </Checkbox>
        <RecordList aria-label="Invoices">
          {optimistic.map((r) => (
            <InvoiceRecord
              key={r.id}
              invoice={r}
              date="due"
              selected={chosen.includes(r.id)}
              select={
                <RecordSelect
                  label={`Select ${r.id}`}
                  checked={chosen.includes(r.id)}
                  onCheckedChange={toggle(r.id)}
                />
              }
            />
          ))}
        </RecordList>
        {pagination}
      </div>

      <TableWrap
        label="Invoices"
        footer={pagination}
        className="hidden tablet:flex"
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableSelectCell
                header
                label="Select all invoices on this page"
                checked={all}
                indeterminate={chosen.length > 0 && !all}
                onCheckedChange={(on) =>
                  setChosen(on ? optimistic.map((r) => r.id) : [])
                }
              />
              {COLUMNS.map((c) => (
                <TableSortHeader
                  key={c.key}
                  numeric={c.numeric}
                  sort={query.sort === c.key ? query.order : "none"}
                  onSort={() => sortBy(c.key)}
                >
                  {c.label}
                </TableSortHeader>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {optimistic.map((r) => (
              <TableRow key={r.id} selected={chosen.includes(r.id)}>
                <TableSelectCell
                  label={`Select ${r.id}`}
                  checked={chosen.includes(r.id)}
                  onCheckedChange={toggle(r.id)}
                />
                <TableCell main>
                  <Link href={`/invoices/${r.id}`}>{r.id}</Link>
                </TableCell>
                <TableCell sub={r.project}>{r.client}</TableCell>
                <TableCell>
                  <StatusBadge status={r.status} />
                </TableCell>
                <TableCell>{formatDate(r.due)}</TableCell>
                <NumCell>
                  <Amount value={r.amount} />
                </NumCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrap>

      {/* It floats at the foot of the screen, so choosing a row never moves
          the table under the pointer. TODO(finding 15): a phone drops the icons
          and counts, or the bar's close button wraps to a second row. */}
      {chosen.length > 0 ? (
        <BulkBar count={chosen.length} onClear={() => setChosen([])}>
          <BulkBarAction
            disabled={payable === 0 || pending}
            onClick={() => run("paid", markInvoicesPaid)}
          >
            <Icon icon={CircleCheck} className="hidden tablet:block" />
            Mark paid
            <Only count={payable} of={chosen.length} />
          </BulkBarAction>
          <BulkBarAction
            disabled={deletable === 0 || pending}
            onClick={() => setConfirming(true)}
          >
            <Icon icon={Trash2} className="hidden tablet:block" />
            Delete drafts
            <Only count={deletable} of={chosen.length} />
          </BulkBarAction>
        </BulkBar>
      ) : null}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent size="sm">
          <DialogHeader dangerIcon={Trash2}>
            <DialogTitle>
              Delete {deletable} draft{" "}
              {deletable === 1 ? "invoice" : "invoices"}?
            </DialogTitle>
          </DialogHeader>
          <DialogBody>
            <DialogDescription>
              Only drafts are deleted. Issued invoices are tax documents and
              stay. This cannot be undone.
            </DialogDescription>
          </DialogBody>
          <DialogActions>
            <DialogClose asChild>
              <Button>Cancel</Button>
            </DialogClose>
            <Button
              variant="danger"
              onClick={() => {
                setConfirming(false);
                run("deleted", deleteInvoiceDrafts);
              }}
            >
              Delete drafts
            </Button>
          </DialogActions>
        </DialogContent>
      </Dialog>

      {toast ? (
        <Toast
          key={toast.key}
          tone={toast.tone}
          description={toast.detail}
          defaultOpen
          onOpenChange={(o) => !o && setToast(null)}
        >
          {toast.text}
        </Toast>
      ) : null}
    </div>
  );
}
