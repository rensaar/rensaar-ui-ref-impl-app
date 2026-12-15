import { Amount, Skeleton, StatCard, StatGrid } from "@rensaar/ui";
import { getSummary } from "@/server/invoicing";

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
    { label: "Billed", value: s.billed, note: "Sent, paid and overdue" },
    { label: "Received", value: s.received, note: "Paid invoices" },
    {
      label: "Outstanding",
      value: s.outstanding,
      note: "Billed, not yet paid",
    },
    {
      label: "Overdue",
      value: s.overdue,
      note: `${String(s.overdueCount)} ${s.overdueCount === 1 ? "invoice" : "invoices"} past the due date`,
    },
  ];
  return (
    <StatGrid role="list" aria-label="Headline figures" className={COLUMNS}>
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
      aria-label="Loading headline figures"
      className={COLUMNS}
    >
      {["Billed", "Received", "Outstanding", "Overdue"].map((label) => (
        <StatCard
          key={label}
          label={label}
          value={<Skeleton className="inline-block h-6 w-2/3" />}
          period={<Skeleton variant="text" className="w-1/2" />}
        />
      ))}
    </StatGrid>
  );
}
