import { Skeleton } from "@rensaar/ui";
import { Section } from "@rensaar/ui/marketing";

// The landing page is prerendered, so this rarely shows. Like every route it
// has one: a public page added later may read data at request time.
export default function Loading() {
  return (
    <Section aria-busy="true">
      <Skeleton variant="text" className="w-1/2" />
      <Skeleton variant="text" className="w-3/4" />
      <Skeleton variant="text" className="w-1/4" />
    </Section>
  );
}
