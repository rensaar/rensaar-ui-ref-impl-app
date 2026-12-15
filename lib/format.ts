import type { InvoiceStatus } from "@/domain/invoicing";
import type { BadgeTone } from "@rensaar/ui";

// Fixed locale and time zone, so the server and the browser print the same
// text and hydration never mismatches.
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`));
}

export const statusLabel: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
};

export const statusTone: Record<InvoiceStatus, BadgeTone> = {
  draft: "neutral",
  sent: "brand",
  paid: "success",
  overdue: "danger",
};
