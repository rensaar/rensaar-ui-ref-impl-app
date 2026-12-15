import { Amount, Skeleton, StatCard, StatGrid } from "@rensaar/ui";
import { messages, plural } from "@/lib/messages";
import { getSummary } from "@/server/invoicing";

const text = messages.dashboard.figures;

/**
 * A full amount in rupees doesn't fit half a phone's width, so each figure
 * takes the row there (the design system's rule for long values), two across
 * from tablet and four on a wide screen.
 */
const COLUMNS = "grid-cols-1 tablet:grid-cols-2";

/** The four headline figures. A Server Component: no JavaScript ships for it. */
export async function Figures() {
  const s = await getSummary();
  const figures = [
    { label: text.billed, value: s.billed, note: text.billedNote },
    { label: text.received, value: s.received, note: text.receivedNote },
    {
      label: text.outstanding,
      value: s.outstanding,
      note: text.outstandingNote,
    },
    {
      label: text.overdue,
      value: s.overdue,
      note: plural(text.overdueNote, s.overdueCount),
    },
  ];
  return (
    <StatGrid role="list" aria-label={text.label} className={COLUMNS}>
      {figures.map((f) => (
        <StatCard
          key={f.label}
          role="listitem"
          label={f.label}
          value={<Amount value={f.value} />}
          period={f.note}
        />
      ))}
    </StatGrid>
  );
}

/** The same cards as Figures, so nothing moves when the data arrives. */
export function FiguresSkeleton() {
  return (
    <StatGrid
      role="group"
      aria-busy="true"
      aria-label={text.loading}
      className={COLUMNS}
    >
      {[text.billed, text.received, text.outstanding, text.overdue].map(
        (label) => (
          <StatCard
            key={label}
            label={label}
            value={<Skeleton className="inline-block h-6 w-2/3" />}
            period={<Skeleton variant="text" className="w-1/2" />}
          />
        ),
      )}
    </StatGrid>
  );
}
