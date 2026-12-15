import type { Metadata } from "next";
import Link from "next/link";
import {
  Accordion,
  AccordionItem,
  Button,
  Heading,
  StatCard,
  StatGrid,
  Text,
} from "@rensaar/ui";
import {
  CtaBand,
  Feature,
  FeatureGrid,
  Hero,
  HeroFrame,
  Section,
  SectionHead,
} from "@rensaar/ui/marketing";
import { ListFilter, ReceiptIndianRupee, Send } from "lucide-react";
import { messages } from "@/lib/messages";

// The words are in the catalog. Each line there describes something the app
// does today. Facts we don't have yet (figures, prices, a customer's words)
// stay as [PLACEHOLDERS] until someone supplies them: the design system never
// invents them.
const text = messages.landing;

export const metadata: Metadata = {
  title: { absolute: text.title },
  description: text.description,
};

const FIGURES = (["billed", "received", "outstanding", "overdue"] as const).map(
  (key) => ({
    name: messages.dashboard.figures[key],
    counts: text.glance[key],
  }),
);

const FEATURES = [
  { icon: ReceiptIndianRupee, ...text.features.tax },
  { icon: Send, ...text.features.reminders },
  { icon: ListFilter, ...text.features.filters },
] as const;

const STEPS = text.steps.items;
const QUESTIONS = text.details.items;

/** The dashboard's figures, as a visitor will see them with their own data. */
function Glance() {
  return (
    <HeroFrame>
      <div className="grid gap-4 p-4 text-left tablet:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Heading level={2} size={4}>
            {text.glance.title}
          </Heading>
          <Text variant="sm" tone="muted">
            {text.glance.account}
          </Text>
        </div>
        <StatGrid>
          {FIGURES.map((f) => (
            <StatCard
              key={f.name}
              label={f.name}
              value={text.glance.value}
              period={f.counts}
            />
          ))}
        </StatGrid>
      </div>
    </HeroFrame>
  );
}

// A static page: no request-time reads, so it is prerendered whole.
export default function LandingPage() {
  return (
    <>
      <Hero
        underNav
        title={text.hero.title}
        lead={text.hero.lead}
        actions={
          <>
            <Button asChild variant="primary" size="xl">
              <Link href="/dashboard">{text.start}</Link>
            </Button>
            <Button asChild size="xl">
              <Link href="/#how-it-works">{text.hero.more}</Link>
            </Button>
          </>
        }
        media={<Glance />}
      />

      <FeatureGrid
        id="features"
        eyebrow={text.features.name}
        title={text.features.title}
      >
        {FEATURES.map((f) => (
          <Feature key={f.title} icon={f.icon} title={f.title}>
            {f.body}
          </Feature>
        ))}
      </FeatureGrid>

      <Section id="how-it-works" tone="subtle">
        <SectionHead eyebrow={text.steps.name} title={text.steps.title} />
        <ol className="grid gap-8 tablet:grid-cols-3">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className="grid content-start gap-2 border-t border-strong pt-4"
            >
              <Text as="span" variant="figure" tone="brand">
                {i + 1}
              </Text>
              <Heading level={3} size={4}>
                {s.title}
              </Heading>
              <Text tone="muted">{s.body}</Text>
            </li>
          ))}
        </ol>
      </Section>

      <Section aria-label={text.quote.label}>
        <figure className="grid max-w-prose gap-3">
          <blockquote>
            <Text variant="lead" tone="strong">
              {text.quote.text}
            </Text>
          </blockquote>
          <figcaption>
            <Text as="span" tone="muted">
              {text.quote.source}
            </Text>
          </figcaption>
        </figure>
      </Section>

      <Section id="details" tone="subtle">
        <SectionHead eyebrow={text.details.name} title={text.details.title} />
        <Accordion flush defaultValue={[QUESTIONS[0]!.title]}>
          {QUESTIONS.map((item) => (
            <AccordionItem
              key={item.title}
              value={item.title}
              title={item.title}
            >
              {item.body}
            </AccordionItem>
          ))}
        </Accordion>
      </Section>

      <CtaBand
        title={text.closing.title}
        text={text.closing.text}
        actions={
          <>
            <Button asChild variant="primary" size="xl">
              <Link href="/dashboard">{text.start}</Link>
            </Button>
            <Button asChild variant="inverse-outline" size="xl">
              <Link href="/invoices/new">{messages.nav.newInvoice}</Link>
            </Button>
          </>
        }
      />
    </>
  );
}
