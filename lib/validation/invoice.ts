import { z } from "zod";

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

const isoDate = z.iso.date("Choose a date.");

export const newInvoiceSchema = z
  .object({
    client: z.string({ error: "Choose a client." }).min(1, "Choose a client."),
    project: z
      .string()
      .trim()
      .min(3, "Name the project in at least 3 characters.")
      .max(80, "Keep the project name under 80 characters."),
    description: z
      .string()
      .trim()
      .max(500, "Keep the description under 500 characters.")
      .optional(),
    amount: z.preprocess(
      rupees,
      z
        .number({ error: "Enter the amount in rupees, like 4,82,500." })
        .positive("The amount must be more than zero."),
    ),
    gstRate: z.enum(["0", "5", "12", "18"], { error: "Choose a GST rate." }),
    supply: z.enum(["intra", "inter"], { error: "Choose the type of supply." }),
    billing: z.enum(["milestone", "monthly", "one-off"], {
      error: "Choose how this is billed.",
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
    error: "The period ends before it starts.",
  });

export type NewInvoice = z.infer<typeof newInvoiceSchema>;
export type NewInvoiceField = keyof NewInvoice;

export const reminderSchema = z.object({
  id: z.string().max(20),
  email: z.email("Enter an email address, like accounts@example.com."),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(500, "Keep the message under 500 characters."),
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
