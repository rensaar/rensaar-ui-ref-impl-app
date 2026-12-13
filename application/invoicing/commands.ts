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

/** What a bulk command did: which ids changed, and why the others didn't. */
export interface BulkResult {
  done: InvoiceId[];
  refused: { id: string; reason: string }[];
}

export async function markPaidMany(
  deps: InvoicingDeps,
  ids: readonly string[],
): Promise<BulkResult> {
  const result: BulkResult = { done: [], refused: [] };
  for (const raw of ids) {
    const outcome = await attempt(async () => {
      const found = await deps.invoices.get(invoiceId(raw));
      if (!found)
        throw new DomainError("not-found", `${raw} no longer exists.`);
      await deps.invoices.save(markPaid(found));
      return found.id;
    });
    if (outcome.ok) result.done.push(outcome.value);
    else result.refused.push({ id: raw, reason: outcome.error.message });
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
      result.refused.push({ id: raw, reason: `${raw} no longer exists.` });
    } else if (!canBeDeleted(found)) {
      result.refused.push({
        id: raw,
        reason: `${raw} has been issued. Cancel it with a credit note instead.`,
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
  message: string;
}

export function sendReminder(
  deps: InvoicingDeps,
  cmd: SendReminder,
): Promise<Outcome<string>> {
  return attempt(async () => {
    const found = await deps.invoices.get(invoiceId(cmd.id));
    if (!found)
      throw new DomainError("not-found", `${cmd.id} no longer exists.`);
    if (!canBeReminded(found)) {
      throw new DomainError(
        "not-remindable",
        `${found.id} isn't owed; there is nothing to remind about.`,
      );
    }
    await deps.notifier.send(
      cmd.email,
      `Reminder: invoice ${found.id}`,
      cmd.message,
    );
    return cmd.email;
  });
}
