import { z } from "zod";
import { messages } from "@/lib/messages";

// Shared by the forms (for their types and field names) and the Server
// Actions (which validate every submission: input from a browser is
// untrusted, whatever the client checked).

// The shape of what a browser sends. The domain's rules (what may be paid or
// deleted, what an amount may be) are enforced by the domain, not here.

export const invoiceIds = z.array(z.string().max(20)).min(1).max(100);

/** "4,82,500" or "₹ 4,82,500.50" → 482500.5; anything else → NaN. */
function rupees(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const cleaned = value.replace(/[₹,\s]/g, "");
  return cleaned === "" ? undefined : Number(cleaned);
}

const text = messages.newInvoice.errors;
const isoDate = z.iso.date(text.date);

export const newInvoiceSchema = z
  .object({
    client: z.string({ error: text.client }).min(1, text.client),
    project: z
      .string()
      .trim()
      .min(3, text.projectShort)
      .max(80, text.projectLong),
    description: z.string().trim().max(500, text.descriptionLong).optional(),
    amount: z.preprocess(
      rupees,
      z
        .number({ error: text.amount })
        .positive(messages.refusals["amount-not-positive"]),
    ),
    gstRate: z.enum(["0", "5", "12", "18"], { error: text.gstRate }),
    supply: z.enum(["intra", "inter"], { error: text.supply }),
    billing: z.enum(["milestone", "monthly", "one-off"], {
      error: text.billing,
    }),
    due: isoDate,
    periodStart: isoDate,
    periodEnd: isoDate,
    notify: z.array(z.string()).max(4).default([]),
    attachments: z.array(z.string().max(200)).max(10).default([]),
    reverseCharge: z.boolean(),
    emailCopy: z.boolean(),
  })
  .refine((v) => v.periodEnd >= v.periodStart, {
    path: ["periodEnd"],
    error: text.periodEnd,
  });

export type NewInvoice = z.infer<typeof newInvoiceSchema>;
export type NewInvoiceField = keyof NewInvoice;

export const reminderSchema = z.object({
  id: z.string().max(20),
  email: z.email(messages.reminder.errors.email),
  message: z
    .string()
    .trim()
    .min(10, messages.reminder.errors.messageShort)
    .max(500, messages.reminder.errors.messageLong),
});

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

/** The first message per field, for showing next to that field. */
export function firstErrors<K extends string>(
  error: z.ZodError,
): FieldErrors<K> {
  const out: FieldErrors<K> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "") as K;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
