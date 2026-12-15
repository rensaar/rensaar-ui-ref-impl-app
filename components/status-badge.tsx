import { Badge } from "@rensaar/ui";
import type { InvoiceStatus } from "@/domain/invoicing";
import { statusLabel, statusTone } from "@/lib/format";

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  return <Badge tone={statusTone[status]}>{statusLabel[status]}</Badge>;
}
