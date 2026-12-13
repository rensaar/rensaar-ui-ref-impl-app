import type { Metadata } from "next";
import Link from "next/link";
import {
  Blueprint,
  Button,
  Card,
  CardBody,
  CardTitle,
  Container,
  Grid,
  GridCell,
  Heading,
  NumCell,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrap,
  Text,
  textVariants,
} from "@rensaar/ui";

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
    title: "CGST, SGST or IGST",
    body: "Enter the amount before tax and choose the rate. A supply within the state carries CGST and SGST; a supply between states carries IGST.",
  },
  {
    title: "Reminders in one step",
    body: "Overdue invoices stand out on the dashboard. Send a reminder from the invoice, to the address you choose and with your own message.",
  },
  {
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

function Kicker({ children }: { children: string }) {
  return (
    <Text variant="kicker" tone="accent">
      {children}
    </Text>
  );
}

const twoDigits = (n: number) => String(n).padStart(2, "0");

// A static page: no request-time reads, so it is prerendered whole.
export default function LandingPage() {
  return (
    <Container className="grid gap-8 pb-8">
      <section className="grid max-w-tablet gap-6 pt-8 desktop:max-w-desktop">
        <Heading level={1}>
          <span className="block">GST invoices in minutes.</span>{" "}
          <span className="block">Paid on time.</span>
        </Heading>
        <Text variant="body-lg" tone="muted" className="max-w-tablet">
          Rensaar Invoicing makes GST-ready invoices, tracks what is due and
          sends reminders to clients who pay late. It is built for freelancers,
          studios and small firms in India.
        </Text>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="primary">
            <Link href="/dashboard">Start invoicing</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/#how-it-works">See how it works</Link>
          </Button>
        </div>
      </section>

      <Blueprint asChild>
        <section aria-labelledby="glance-heading" className="grid gap-4 p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-divider pb-3">
            <Heading level={2} size={4} id="glance-heading">
              Your year, at a glance
            </Heading>
            <Text variant="data-label" tone="muted" as="span">
              Sample account
            </Text>
          </div>
          <TableWrap label="Your year, at a glance">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>No.</TableHeaderCell>
                  <TableHeaderCell>Figure</TableHeaderCell>
                  <TableHeaderCell numeric>Amount</TableHeaderCell>
                  <TableHeaderCell>What it counts</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {FIGURES.map((f, i) => (
                  <TableRow key={f.name}>
                    <TableCell className="text-muted">
                      {twoDigits(i + 1)}
                    </TableCell>
                    <TableCell>{f.name}</TableCell>
                    <NumCell>₹ [N]</NumCell>
                    <TableCell>{f.counts}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableWrap>
          <Text variant="caption" tone="muted">
            The dashboard shows these figures from your own invoices, in Indian
            grouping.
          </Text>
        </section>
      </Blueprint>

      <section
        id="features"
        aria-labelledby="features-heading"
        className="grid scroll-mt-8 gap-4 pt-8"
      >
        <Kicker>02 · Features</Kicker>
        <Heading level={2} id="features-heading">
          Tax, reminders and filters
        </Heading>
        {/* Stacked on phones, the cards need room for their corner marks. */}
        <Grid className="gap-y-6">
          {FEATURES.map((f) => (
            <GridCell key={f.title} span={4}>
              <Card className="h-full p-6">
                <CardTitle>{f.title}</CardTitle>
                <CardBody>{f.body}</CardBody>
              </Card>
            </GridCell>
          ))}
        </Grid>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="grid scroll-mt-8 gap-4 pt-8"
      >
        <Kicker>03 · How it works</Kicker>
        <Heading level={2} id="how-heading">
          From draft to paid in 3 steps
        </Heading>
        <Grid asChild>
          <ol>
            {STEPS.map((s, i) => (
              <GridCell key={s.title} span={4} asChild>
                <li className="grid content-start gap-2 border-t border-accent pt-4">
                  <Text variant="data-strong" tone="accent" as="span">
                    {twoDigits(i + 1)}
                  </Text>
                  <Heading level={3} size={4}>
                    {s.title}
                  </Heading>
                  <Text>{s.body}</Text>
                </li>
              </GridCell>
            ))}
          </ol>
        </Grid>
      </section>

      <section aria-label="What customers say" className="pt-8">
        <figure className="grid max-w-tablet gap-3 desktop:max-w-desktop">
          <blockquote className="font-heading text-heading-3-mobile tablet:text-heading-3-tablet desktop:text-heading-3">
            “[A short quote from a customer about the time or money invoicing
            now saves them.]”
          </blockquote>
          <figcaption className={textVariants({ tone: "muted" })}>
            [Name], [role], [company]
          </figcaption>
        </figure>
      </section>

      <section
        id="details"
        aria-labelledby="details-heading"
        className="grid scroll-mt-8 gap-4 pt-8"
      >
        <Kicker>04 · Details</Kicker>
        <Heading level={2} id="details-heading">
          Before you start
        </Heading>
        <Grid>
          {QUESTIONS.map((item) => (
            <GridCell
              key={item.q}
              span={6}
              className="grid content-start gap-2"
            >
              <Heading level={3} size={5}>
                {item.q}
              </Heading>
              <Text tone="muted">{item.a}</Text>
            </GridCell>
          ))}
        </Grid>
      </section>

      <section
        aria-labelledby="start-heading"
        className="grid justify-items-start gap-4 border-t border-divider pt-8"
      >
        <Heading level={2} id="start-heading">
          Send your next invoice today
        </Heading>
        <Text tone="muted">
          The app needs no setup. Open the dashboard and create your first
          invoice.
        </Text>
        <Button asChild variant="primary">
          <Link href="/dashboard">Start invoicing</Link>
        </Button>
      </section>
    </Container>
  );
}
