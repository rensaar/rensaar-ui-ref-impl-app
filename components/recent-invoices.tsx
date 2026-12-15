import Link from "next/link";
import {
  Amount,
  NumCell,
  RecordList,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
} from "@rensaar/ui";
import { getRecentInvoices } from "@/server/invoicing";
import { formatDate } from "@/lib/format";
import { messages } from "@/lib/messages";
import { InvoiceRecord } from "./invoices/invoice-rows";
import { StatusBadge } from "./status-badge";

const text = messages.invoice;
const title = messages.dashboard.recent.title;

/** The table's columns, shared with its skeleton. */
export const RECENT_COLUMNS = [
  text.name,
  text.client,
  text.status,
  text.issued,
  text.amount,
];

export async function RecentInvoices() {
  const rows = await getRecentInvoices(5);
  return (
    <>
      <div className="tablet:hidden">
        <RecordList aria-label={title}>
          {rows.map((i) => (
            <InvoiceRecord key={i.id} invoice={i} date="issued" />
          ))}
        </RecordList>
      </div>
      <TableWrap label={title} className="hidden tablet:flex">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>{text.name}</TableHeaderCell>
              <TableHeaderCell>{text.client}</TableHeaderCell>
              <TableHeaderCell>{text.status}</TableHeaderCell>
              <TableHeaderCell>{text.issued}</TableHeaderCell>
              <TableHeaderCell numeric>{text.amount}</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((i) => (
              <TableRow key={i.id}>
                <TableCell main>
                  <Link href={`/invoices/${i.id}`}>{i.id}</Link>
                </TableCell>
                <TableCell>{i.client}</TableCell>
                <TableCell>
                  <StatusBadge status={i.status} />
                </TableCell>
                <TableCell>{formatDate(i.issued)}</TableCell>
                <NumCell>
                  <Amount value={i.amount} />
                </NumCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrap>
    </>
  );
}
