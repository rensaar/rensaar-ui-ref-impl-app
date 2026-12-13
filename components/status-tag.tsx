import { Tag } from "@rensaar/ui";
import type { InvoiceStatus } from "@/domain/invoicing";
import { statusLabel, statusTone } from "@/lib/format";

export function StatusTag({ status }: { status: InvoiceStatus }) {
  return <Tag tone={statusTone[status]}>{statusLabel[status]}</Tag>;
}
