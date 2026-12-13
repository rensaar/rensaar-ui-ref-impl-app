import "server-only";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import * as commands from "@/application/invoicing/commands";
import type { InvoicingDeps } from "@/application/invoicing/ports";
import * as queries from "@/application/invoicing/queries";
import type { InvoiceQuery } from "@/application/invoicing/views";
import { consoleNotifier } from "@/infrastructure/console-notifier";
import { InMemoryInvoiceRepository } from "@/infrastructure/in-memory-invoice-repository";
import { seedInvoices } from "@/infrastructure/seed";

// The composition root: the one module that wires the domain to its adapters
// and to Next.js (caching and cache invalidation). Pages and Server Actions
// import from here only. Server-only: none of it reaches the browser.

const store = globalThis as unknown as {
  __invoiceRepo?: InMemoryInvoiceRepository;
};
// One repository per server process; kept on globalThis so dev reloads keep it.
store.__invoiceRepo ??= new InMemoryInvoiceRepository(seedInvoices());

const deps: InvoicingDeps = {
  invoices: store.__invoiceRepo,
  notifier: consoleNotifier,
  today: () => new Date().toISOString().slice(0, 10),
};

const TAG = "invoices";

/** Stands in for a network round trip, so streaming and skeletons show. */
const latency = () => new Promise((r) => setTimeout(r, 400));

// Reads: cached across requests, tagged, invalidated by the writes below.

export async function getInvoicePage(q: InvoiceQuery) {
  "use cache";
  cacheTag(TAG);
  cacheLife("hours");
  await latency();
  return queries.pageOfInvoices(deps.invoices, q);
}

export async function getInvoice(id: string) {
  "use cache";
  cacheTag(TAG);
  cacheLife("hours");
  await latency();
  return queries.invoiceById(deps.invoices, id);
}

export async function getSummary() {
  "use cache";
  cacheTag(TAG);
  cacheLife("hours");
  await latency();
  return queries.summary(deps.invoices);
}

export async function getRecentInvoices(count: number) {
  "use cache";
  cacheTag(TAG);
  cacheLife("hours");
  await latency();
  return queries.recentInvoices(deps.invoices, count);
}

export async function getClientNames() {
  "use cache";
  cacheTag(TAG);
  cacheLife("hours");
  return queries.clientNames(deps.invoices);
}

// Writes: run the use case, then invalidate what it changed.

export async function createDraft(cmd: commands.CreateDraft) {
  const outcome = await commands.createDraft(deps, cmd);
  if (outcome.ok) updateTag(TAG);
  return outcome;
}

export async function markPaid(ids: readonly string[]) {
  const result = await commands.markPaidMany(deps, ids);
  if (result.done.length) updateTag(TAG);
  return result;
}

export async function deleteDrafts(ids: readonly string[]) {
  const result = await commands.deleteDrafts(deps, ids);
  if (result.done.length) updateTag(TAG);
  return result;
}

export async function sendReminder(cmd: commands.SendReminder) {
  return commands.sendReminder(deps, cmd);
}
