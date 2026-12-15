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

export const metadata: Metadata = {
  title: { absolute: "Rensaar Invoicing: GST invoices, paid on time" },
  description:
    "GST-ready invoices, reminders for late payers and a clear view of who owes what. For freelancers, studios and small firms in India.",
};

// Each line describes something the app does today. Facts we don't have yet
// (figures, prices, a customer's words) stay as [PLACEHOLDERS] until someone
// supplies them: the design system never invents them.
const FIGURES = [
  { name: "Billed", counts: "Every invoice sent this year, tax included" },
  { name: "Received", counts: "Invoices marked paid" },
  { name: "Outstanding", counts: "Sent and not yet paid, overdue included" },
  { name: "Overdue", counts: "Past the due date and unpaid" },
] as const;

const FEATURES = [
  {
    icon: ReceiptIndianRupee,
    title: "CGST, SGST or IGST",
    body: "Enter the amount before tax and choose the rate. A supply within the state carries CGST and SGST; a supply between states carries IGST.",
  },
  {
    icon: Send,
    title: "Reminders in one step",
    body: "Overdue invoices stand out on the dashboard. Send a reminder from the invoice, to the address you choose and with your own message.",
  },
  {
    icon: ListFilter,
    title: "Filters and batch actions",
    body: "Filter by status, sort by date or amount, and mark a batch as paid at once. A filtered list keeps its link, so you can share it.",
  },
] as const;

const STEPS = [
  {
    title: "Create",
    body: "Client, project, amount, GST and due date. Attach timesheets as PDF or images, and copy in up to 4 people.",
  },
  {
    title: "Send",
    body: "A sent invoice is a tax document. It cannot be deleted, only marked paid. Drafts can be deleted until they are sent.",
  },
  {
    title: "Get paid",
    body: "Mark it paid when the money arrives. The received and outstanding figures update at once.",
  },
] as const;

const QUESTIONS = [
  {
    q: "Changing a sent invoice",
    a: "A sent invoice is a tax document and cannot be changed. Mark it paid, or issue a new one.",
  },
  {
    q: "Phones",
    a: "Each screen has a phone layout, and invoice lists become cards.",
  },
  { q: "Price", a: "[PRICE AND PLANS]" },
  {
    q: "Trying it first",
    a: "The app opens with sample invoices, so each step can be tried before you add your own.",
  },
] as const;

/** The dashboard's figures, as a visitor will see them with their own data. */
function Glance() {
  return (
    <HeroFrame>
      <div className="grid gap-4 p-4 text-left tablet:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Heading level={2} size={4}>
            Your year, at a glance
          </Heading>
          <Text variant="sm" tone="muted">
            Sample account
          </Text>
        </div>
        <StatGrid>
          {FIGURES.map((f) => (
            <StatCard
              key={f.name}
              label={f.name}
              value="₹ [N]"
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
        title="GST invoices in minutes. Paid on time."
        lead="Rensaar Invoicing makes GST-ready invoices, tracks what is due and sends reminders to clients who pay late. It is built for freelancers, studios and small firms in India."
        actions={
          <>
            <Button asChild variant="primary" size="xl">
              <Link href="/dashboard">Start invoicing</Link>
            </Button>
            <Button asChild size="xl">
              <Link href="/#how-it-works">See how it works</Link>
            </Button>
          </>
        }
        media={<Glance />}
      />

      <FeatureGrid
        id="features"
        eyebrow="Features"
        title="Tax, reminders and filters"
      >
        {FEATURES.map((f) => (
          <Feature key={f.title} icon={f.icon} title={f.title}>
            {f.body}
          </Feature>
        ))}
      </FeatureGrid>

      <Section id="how-it-works" tone="subtle">
        <SectionHead
          eyebrow="How it works"
          title="From draft to paid in 3 steps"
        />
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

      <Section aria-label="What customers say">
        <figure className="grid max-w-prose gap-3">
          <blockquote>
            <Text variant="lead" tone="strong">
              “[A short quote from a customer about the time or money invoicing
              now saves them.]”
            </Text>
          </blockquote>
          <figcaption>
            <Text as="span" tone="muted">
              [Name], [role], [company]
            </Text>
          </figcaption>
        </figure>
      </Section>

      <Section id="details" tone="subtle">
        <SectionHead eyebrow="Details" title="Before you start" />
        <Accordion flush defaultValue={[QUESTIONS[0].q]}>
          {QUESTIONS.map((item) => (
            <AccordionItem key={item.q} value={item.q} title={item.q}>
              {item.a}
            </AccordionItem>
          ))}
        </Accordion>
      </Section>

      <CtaBand
        title="Send your next invoice today"
        text="The app needs no setup. Open the dashboard and create your first invoice."
        actions={
          <>
            <Button asChild variant="primary" size="xl">
              <Link href="/dashboard">Start invoicing</Link>
            </Button>
            <Button asChild variant="inverse-outline" size="xl">
              <Link href="/invoices/new">New invoice</Link>
            </Button>
          </>
        }
      />
    </>
  );
}
