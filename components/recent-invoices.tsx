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
import { InvoiceRecord } from "./invoices/invoice-rows";
import { StatusTag } from "./status-tag";

export const RECENT_COLUMNS = [
  "Invoice",
  "Client",
  "Status",
  "Issued",
  "Amount",
];

export async function RecentInvoices() {
  const rows = await getRecentInvoices(5);
  return (
    <>
      <div className="tablet:hidden">
        <RecordList aria-label="Recent invoices">
          {rows.map((i) => (
            <InvoiceRecord key={i.id} invoice={i} date="issued" />
          ))}
        </RecordList>
      </div>
      <TableWrap label="Recent invoices" className="hidden tablet:block">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Invoice</TableHeaderCell>
              <TableHeaderCell>Client</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Issued</TableHeaderCell>
              <TableHeaderCell numeric>Amount</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((i) => (
              <TableRow key={i.id}>
                <TableCell>
                  <Link
                    href={`/invoices/${i.id}`}
                    className="whitespace-nowrap"
                  >
                    <code>{i.id}</code>
                  </Link>
                </TableCell>
                <TableCell>{i.client}</TableCell>
                <TableCell>
                  <StatusTag status={i.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatDate(i.issued)}
                </TableCell>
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
