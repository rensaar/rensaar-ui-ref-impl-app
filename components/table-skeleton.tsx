import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
} from "@rensaar/ui";

/** A table's frame with placeholder rows: same columns, same row height. */
export function TableSkeleton({
  label,
  columns,
  rows = 5,
}: {
  /** Says that the table is loading. */
  label: string;
  columns: string[];
  rows?: number;
}) {
  return (
    <div aria-busy="true">
      <TableWrap label={label}>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((c) => (
                <TableHeaderCell key={c}>{c}</TableHeaderCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.from({ length: rows }, (_, r) => (
              <TableRow key={r}>
                {columns.map((c) => (
                  <TableCell key={c}>
                    <Skeleton variant="text" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableWrap>
    </div>
  );
}
