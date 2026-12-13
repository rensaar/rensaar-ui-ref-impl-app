import {
  Amount,
  Card,
  CardKicker,
  CardMeta,
  Grid,
  Skeleton,
  Text,
} from "@rensaar/ui";
import { getSummary } from "@/server/invoicing";

/**
 * Two up on mobile (2 of 4 columns), four up from tablet (2 of 8, 3 of 12):
 * headline figures read best side by side, not as a tall stack of cards.
 */
const CELL = "col-span-2 desktop:col-span-3";

function Figure({
  label,
  value,
  note,
}: {
  label: string;
  value: number;
  note: string;
}) {
  return (
    <Card className="h-full">
      <CardKicker>{label}</CardKicker>
      <Text as="p" variant="data-strong" className="my-2">
        <Amount value={value} />
      </Text>
      <CardMeta>{note}</CardMeta>
    </Card>
  );
}

/** The four headline figures. A Server Component: no JavaScript ships for it. */
export async function Figures() {
  const s = await getSummary();
  return (
    <Grid role="list" aria-label="Headline figures">
      <div className={CELL} role="listitem">
        <Figure label="Billed" value={s.billed} note="Sent, paid and overdue" />
      </div>
      <div className={CELL} role="listitem">
        <Figure label="Received" value={s.received} note="Paid invoices" />
      </div>
      <div className={CELL} role="listitem">
        <Figure
          label="Outstanding"
          value={s.outstanding}
          note="Billed, not yet paid"
        />
      </div>
      <div className={CELL} role="listitem">
        <Figure
          label="Overdue"
          value={s.overdue}
          note={`${String(s.overdueCount)} ${s.overdueCount === 1 ? "invoice" : "invoices"} past the due date`}
        />
      </div>
    </Grid>
  );
}

/** Same frame as Figures, so nothing moves when the data arrives. */
export function FiguresSkeleton() {
  return (
    <Grid aria-busy="true" aria-label="Loading headline figures">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={CELL}>
          <Card className="h-full">
            <Skeleton variant="text" className="w-1/3" />
            <Skeleton variant="text" className="my-2 w-2/3" />
            <Skeleton variant="text" className="w-1/2" />
          </Card>
        </div>
      ))}
    </Grid>
  );
}
