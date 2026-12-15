"use server";

import { redirect } from "next/navigation";
import type { BulkResult } from "@/application/invoicing/views";
import type { DomainErrorCode } from "@/domain/invoicing";
import { fill, messages, refusal } from "@/lib/messages";
import * as invoicing from "@/server/invoicing";
import {
  firstErrors,
  invoiceIds,
  newInvoiceSchema,
  reminderSchema,
  type FieldErrors,
  type NewInvoiceField,
} from "@/lib/validation/invoice";

// The interface layer. Server Actions are public endpoints: each checks the
// shape of its input with Zod, then hands it to a use case, which applies the
// domain's rules. A real app also checks here who is calling.

export interface BulkActionResult {
  done: string[];
  /** What was left alone, and why, in words. */
  refused: { id: string; reason: string }[];
}

/** A use case's result with its refusals put into words. */
function inWords(result: BulkResult): BulkActionResult {
  return {
    done: result.done,
    refused: result.refused.map((r) => ({
      id: r.id,
      reason: refusal(r.reason),
    })),
  };
}

const nothingChosen: BulkActionResult = {
  done: [],
  refused: [{ id: "", reason: messages.invoices.bulk.chooseFirst }],
};

export async function markInvoicesPaid(
  ids: unknown,
): Promise<BulkActionResult> {
  const parsed = invoiceIds.safeParse(ids);
  return parsed.success
    ? inWords(await invoicing.markPaid(parsed.data))
    : nothingChosen;
}

export async function deleteInvoiceDrafts(
  ids: unknown,
): Promise<BulkActionResult> {
  const parsed = invoiceIds.safeParse(ids);
  return parsed.success
    ? inWords(await invoicing.deleteDrafts(parsed.data))
    : nothingChosen;
}

export type ReminderState =
  | { status: "idle" }
  | { status: "sent"; to: string; at: number }
  | {
      status: "error";
      errors: FieldErrors<"email" | "message" | "form">;
      fields: { email: string; message: string };
    };

export async function sendReminder(
  _previous: ReminderState,
  form: FormData,
): Promise<ReminderState> {
  const fields = {
    email: String(form.get("email") ?? ""),
    message: String(form.get("message") ?? ""),
  };
  const parsed = reminderSchema.safeParse({ id: form.get("id"), ...fields });
  if (!parsed.success) {
    return { status: "error", errors: firstErrors(parsed.error), fields };
  }
  const outcome = await invoicing.sendReminder({
    ...parsed.data,
    subject: fill(messages.reminder.subject, { id: parsed.data.id }),
  });
  if (!outcome.ok) {
    return {
      status: "error",
      errors: { form: refusal(outcome.error) },
      fields,
    };
  }
  return { status: "sent", to: outcome.value, at: Date.now() };
}

/** The field each refusal concerns; any other is about the whole form. */
const FIELD_OF: Partial<Record<DomainErrorCode, NewInvoiceField>> = {
  "amount-not-a-number": "amount",
  "amount-not-positive": "amount",
  "amount-too-large": "amount",
  "due-before-issue": "due",
};

export interface CreateInvoiceState {
  errors: FieldErrors<NewInvoiceField | "form">;
  /** What was sent, so the form shows it again after React resets it. */
  fields: Record<string, string | string[]>;
}

export async function createInvoice(
  _previous: CreateInvoiceState,
  form: FormData,
): Promise<CreateInvoiceState> {
  const text = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : undefined;
  };
  const fields: CreateInvoiceState["fields"] = {};
  for (const [k, v] of form.entries()) {
    if (typeof v !== "string" || k.startsWith("$")) continue;
    const now = fields[k];
    fields[k] = now === undefined ? v : [...[now].flat(), v];
  }
  const parsed = newInvoiceSchema.safeParse({
    client: text("client"),
    project: text("project"),
    description: text("description"),
    amount: text("amount"),
    gstRate: text("gstRate"),
    supply: text("supply"),
    billing: text("billing"),
    due: text("due"),
    periodStart: text("periodStart"),
    periodEnd: text("periodEnd"),
    notify: form.getAll("notify").map(String),
    attachments: form.getAll("attachments").map(String),
    reverseCharge: form.get("reverseCharge") === "on",
    emailCopy: form.get("emailCopy") === "on",
  });
  if (!parsed.success) return { errors: firstErrors(parsed.error), fields };

  const outcome = await invoicing.createDraft({
    client: parsed.data.client,
    project: parsed.data.project,
    amountInRupees: parsed.data.amount,
    due: parsed.data.due,
  });
  if (!outcome.ok) {
    // The domain refused it: show its reason by the field it concerns.
    const field = FIELD_OF[outcome.error.code] ?? "form";
    return { errors: { [field]: refusal(outcome.error) }, fields };
  }
  redirect(`/invoices/${outcome.value}?created=1`);
}
