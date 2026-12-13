"use server";

import { redirect } from "next/navigation";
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
  refused: { id: string; reason: string }[];
}

const nothingChosen: BulkActionResult = {
  done: [],
  refused: [{ id: "", reason: "Choose invoices first." }],
};

export async function markInvoicesPaid(
  ids: unknown,
): Promise<BulkActionResult> {
  const parsed = invoiceIds.safeParse(ids);
  return parsed.success ? invoicing.markPaid(parsed.data) : nothingChosen;
}

export async function deleteInvoiceDrafts(
  ids: unknown,
): Promise<BulkActionResult> {
  const parsed = invoiceIds.safeParse(ids);
  return parsed.success ? invoicing.deleteDrafts(parsed.data) : nothingChosen;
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
  const outcome = await invoicing.sendReminder(parsed.data);
  if (!outcome.ok) {
    return { status: "error", errors: { form: outcome.error.message }, fields };
  }
  return { status: "sent", to: outcome.value, at: Date.now() };
}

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
    const field: NewInvoiceField | "form" =
      outcome.error.code === "invalid-amount"
        ? "amount"
        : outcome.error.code === "due-before-issue"
          ? "due"
          : "form";
    return { errors: { [field]: outcome.error.message }, fields };
  }
  redirect(`/invoices/${outcome.value}?created=1`);
}
