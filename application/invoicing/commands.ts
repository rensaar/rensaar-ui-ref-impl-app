import {
  canBeDeleted,
  canBeReminded,
  draftInvoice,
  DomainError,
  invoiceId,
  isInvoiceId,
  markPaid,
  nextInvoiceId,
  rupees,
  type InvoiceId,
} from "@/domain/invoicing";
import type { InvoicingDeps } from "./ports";
import type { BulkResult } from "./views";

// Writes. Each takes already-shaped input (the interface layer validated its
// form), applies the domain's rules, and saves through the repository.

export type Outcome<T> =
  { ok: true; value: T } | { ok: false; error: DomainError };

async function attempt<T>(run: () => Promise<T>): Promise<Outcome<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (e) {
    if (e instanceof DomainError) return { ok: false, error: e };
    throw e;
  }
}

export interface CreateDraft {
  client: string;
  project: string;
  amountInRupees: number;
  due: string;
}

export function createDraft(
  deps: InvoicingDeps,
  cmd: CreateDraft,
): Promise<Outcome<InvoiceId>> {
  return attempt(async () => {
    const today = deps.today();
    const id = nextInvoiceId(
      await deps.invoices.lastId(),
      Number(today.slice(0, 4)),
    );
    const invoice = draftInvoice({
      id,
      client: cmd.client,
      project: cmd.project,
      amount: rupees(cmd.amountInRupees),
      issued: today,
      due: cmd.due,
    });
    await deps.invoices.save(invoice);
    return id;
  });
}

export async function markPaidMany(
  deps: InvoicingDeps,
  ids: readonly string[],
): Promise<BulkResult> {
  const result: BulkResult = { done: [], refused: [] };
  for (const raw of ids) {
    const outcome = await attempt(async () => {
      const found = await deps.invoices.get(invoiceId(raw));
      if (!found) throw new DomainError("not-found", { id: raw });
      await deps.invoices.save(markPaid(found));
      return found.id;
    });
    if (outcome.ok) result.done.push(outcome.value);
    else result.refused.push({ id: raw, reason: outcome.error });
  }
  return result;
}

export async function deleteDrafts(
  deps: InvoicingDeps,
  ids: readonly string[],
): Promise<BulkResult> {
  const result: BulkResult = { done: [], refused: [] };
  for (const raw of ids) {
    const found = isInvoiceId(raw) ? await deps.invoices.get(raw) : null;
    if (!found) {
      result.refused.push({
        id: raw,
        reason: { code: "not-found", values: { id: raw } },
      });
    } else if (!canBeDeleted(found)) {
      result.refused.push({
        id: raw,
        reason: { code: "already-issued", values: { id: raw } },
      });
    } else {
      await deps.invoices.remove(found.id);
      result.done.push(found.id);
    }
  }
  return result;
}

export interface SendReminder {
  id: string;
  email: string;
  subject: string;
  message: string;
}

export function sendReminder(
  deps: InvoicingDeps,
  cmd: SendReminder,
): Promise<Outcome<string>> {
  return attempt(async () => {
    const found = await deps.invoices.get(invoiceId(cmd.id));
    if (!found) throw new DomainError("not-found", { id: cmd.id });
    if (!canBeReminded(found)) {
      throw new DomainError("not-owed", { id: found.id });
    }
    await deps.notifier.send(cmd.email, cmd.subject, cmd.message);
    return cmd.email;
  });
}
