import {
  invoiceId,
  rupees,
  type Invoice,
  type InvoiceStatus,
} from "@/domain/invoicing";

// Sample data. Client names are placeholders; no figure here describes a real
// client or project.
const clients = [
  "[CLIENT A]",
  "[CLIENT B]",
  "[CLIENT C]",
  "[CLIENT D]",
  "[CLIENT E]",
  "[CLIENT F]",
];
const projects = [
  "Plant layout, 48 MWp",
  "Energy yield study",
  "Cable schedule",
  "BESS sizing, 20 MWh",
  "Substation SLD",
  "Earthing design",
];
const statuses: InvoiceStatus[] = [
  "paid",
  "paid",
  "sent",
  "overdue",
  "paid",
  "draft",
  "sent",
];

function day(offset: number): string {
  return new Date(Date.UTC(2026, 11, 1) + offset * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

export function seedInvoices(): Invoice[] {
  return Array.from({ length: 27 }, (_, i) => ({
    id: invoiceId(`INV-2026-${String(143 - i).padStart(4, "0")}`),
    client: clients[(i * 5) % clients.length]!,
    project: projects[(i * 7) % projects.length]!,
    status: statuses[i % statuses.length]!,
    issued: day(-i * 4),
    due: day(-i * 4 + 30),
    amount: rupees(25_000 * (((i * 37) % 23) + 2)),
  }));
}
