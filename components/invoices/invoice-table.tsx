"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { useOptimistic, useState, useTransition } from "react";
import {
  Amount,
  BulkBar,
  BulkBarAction,
  Button,
  Checkbox,
  cn,
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  EmptyState,
  Icon,
  NumCell,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSelectCell,
  TableSortHeader,
  TableWrap,
  Text,
  Toast,
} from "@rensaar/ui";
import { CircleCheck, FileSearch, Trash2 } from "lucide-react";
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
import { formatDate } from "@/lib/format";
import { invoiceSearch } from "@/lib/search";
import { StatusTag } from "../status-tag";
import { InvoiceRow, InvoiceRows } from "./invoice-rows";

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

function summarise(
  verb: string,
  result: BulkActionResult,
): { tone: "success" | "warning"; text: string } {
  const done = result.done.length;
  const refused = result.refused.filter((r) => r.id);
  const head = `${String(done)} ${done === 1 ? "invoice" : "invoices"} ${verb}.`;
  if (!refused.length) return { tone: "success", text: head };
  return {
    tone: "warning",
    text: `${head} ${String(refused.length)} left as they were: ${refused[0]!.reason}`,
  };
}

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: "id", label: "Invoice" },
  { key: "client", label: "Client" },
  { key: "status", label: "Status" },
  { key: "due", label: "Due" },
  { key: "amount", label: "Amount", numeric: true },
];

/**
 * The invoices table: sorting (in the URL), selection, and bulk actions that
 * show at once (useOptimistic) while the Server Action runs. Which rows an
 * action may touch is the domain's call: the view carries canBePaid and
 * canBeDeleted, and the server enforces them again.
 */
export function InvoiceTable({
  rows,
  query,
}: {
  rows: InvoiceView[];
  query: InvoiceQuery;
}) {
  const router = useRouter();
  const [chosen, setChosen] = useState<string[]>([]);
  const [optimistic, change] = useOptimistic(rows, applyChange);
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<{
    tone: "success" | "warning";
    text: string;
    key: number;
  } | null>(null);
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
    return (
      <EmptyState
        icon={FileSearch}
        titleLevel={2}
        title="No invoices here"
        description="No invoice has this status. Choose another status, or make a new invoice."
        action={
          <Button asChild>
            <Link href="/invoices/new">New invoice</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid gap-2" aria-busy={pending || undefined}>
      {/* The hint and the bulk bar share one grid cell, so choosing a row
          swaps them without moving the table under the pointer. */}
      <div className="grid">
        <Text
          variant="caption"
          tone="muted"
          className={cn(
            "col-start-1 row-start-1 self-center",
            chosen.length > 0 && "invisible",
          )}
        >
          Choose invoices to mark them paid or delete drafts.
        </Text>
        <BulkBar
          count={chosen.length}
          onClear={() => setChosen([])}
          inert={chosen.length === 0}
          className={cn(
            "col-start-1 row-start-1",
            chosen.length === 0 && "invisible",
          )}
        >
          <BulkBarAction
            disabled={payable === 0 || pending}
            onClick={() => run("paid", markInvoicesPaid)}
          >
            <Icon icon={CircleCheck} size="button" />
            Mark paid
            {payable && payable < chosen.length ? ` (${String(payable)})` : ""}
          </BulkBarAction>
          <BulkBarAction
            disabled={deletable === 0 || pending}
            onClick={() => setConfirming(true)}
          >
            <Icon icon={Trash2} size="button" />
            Delete drafts
            {deletable && deletable < chosen.length
              ? ` (${String(deletable)})`
              : ""}
          </BulkBarAction>
        </BulkBar>
      </div>

      {/* Phones: a list (see InvoiceRows). Tablet and up: the table. */}
      <div className="tablet:hidden">
        <div className="py-2">
          <Checkbox
            checked={all}
            indeterminate={chosen.length > 0 && !all}
            onCheckedChange={(on) =>
              setChosen(on ? optimistic.map((r) => r.id) : [])
            }
          >
            Select all on this page
          </Checkbox>
        </div>
        <InvoiceRows label="Invoices">
          {optimistic.map((r) => (
            <InvoiceRow
              key={r.id}
              invoice={r}
              date="due"
              selected={chosen.includes(r.id)}
              leading={
                <Checkbox
                  checked={chosen.includes(r.id)}
                  onCheckedChange={toggle(r.id)}
                >
                  <span className="sr-only">Select {r.id}</span>
                </Checkbox>
              }
            />
          ))}
        </InvoiceRows>
      </div>

      <TableWrap label="Invoices" className="hidden tablet:block">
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
                <TableCell>
                  <Link
                    href={`/invoices/${r.id}`}
                    className="whitespace-nowrap"
                  >
                    <code>{r.id}</code>
                  </Link>
                </TableCell>
                <TableCell>
                  {r.client}
                  <Text
                    as="span"
                    variant="caption"
                    tone="muted"
                    className="block"
                  >
                    {r.project}
                  </Text>
                </TableCell>
                <TableCell>
                  <StatusTag status={r.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatDate(r.due)}
                </TableCell>
                <NumCell>
                  <Amount value={r.amount} />
                </NumCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrap>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogTitle>
            Delete {deletable} draft {deletable === 1 ? "invoice" : "invoices"}?
          </DialogTitle>
          <DialogDescription>
            Only drafts are deleted; issued invoices stay, because they are tax
            documents. This can’t be undone.
          </DialogDescription>
          <DialogActions>
            <DialogClose asChild>
              <Button>Keep them</Button>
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
          defaultOpen
          onOpenChange={(o) => !o && setToast(null)}
        >
          {toast.text}
        </Toast>
      ) : null}
    </div>
  );
}
