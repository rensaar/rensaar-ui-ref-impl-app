import { describe, expect, it } from "vitest";
import {
  draftInvoice,
  invoiceId,
  rupees,
  type InvoiceStatus,
} from "@/domain/invoicing";
import { InMemoryInvoiceRepository } from "@/infrastructure/in-memory-invoice-repository";
import { pageOfInvoices, summary } from "./queries";
import type { InvoiceQuery } from "./views";

const invoice = (n: number, amount: number, status: InvoiceStatus) => ({
  ...draftInvoice({
    id: invoiceId(`INV-2026-${String(n).padStart(4, "0")}`),
    client: "[CLIENT A]",
    project: "Plant layout",
    amount: rupees(amount),
    issued: "2026-12-01",
    due: "2026-12-31",
  }),
  status,
});

const query: InvoiceQuery = {
  status: "all",
  sort: "id",
  order: "ascending",
  page: 1,
};

describe("a page of invoices", () => {
  it("filters by status, then sorts amounts as numbers", async () => {
    const repo = new InMemoryInvoiceRepository([
      invoice(1, 9_000, "sent"),
      invoice(2, 50_000, "paid"),
      invoice(3, 10_000, "sent"),
    ]);
    const ids = async (order: InvoiceQuery["order"]) =>
      (
        await pageOfInvoices(repo, {
          ...query,
          status: "sent",
          sort: "amount",
          order,
        })
      ).rows.map((r) => r.id);
    expect(await ids("ascending")).toEqual(["INV-2026-0001", "INV-2026-0003"]);
    expect(await ids("descending")).toEqual(["INV-2026-0003", "INV-2026-0001"]);
  });

  it("holds ten, and a page past the end is the last one", async () => {
    const repo = new InMemoryInvoiceRepository(
      Array.from({ length: 21 }, (_, i) => invoice(i + 1, 1_000, "sent")),
    );
    const second = await pageOfInvoices(repo, { ...query, page: 2 });
    expect(second.rows[0]?.id).toBe("INV-2026-0011");
    expect(second.rows).toHaveLength(10);

    const beyond = await pageOfInvoices(repo, { ...query, page: 99 });
    expect(beyond).toMatchObject({ page: 3, pages: 3, total: 21 });
    expect(beyond.rows.map((r) => r.id)).toEqual(["INV-2026-0021"]);
  });

  it("is page 1 of 1 when nothing matches", async () => {
    const repo = new InMemoryInvoiceRepository([invoice(1, 1_000, "sent")]);
    expect(await pageOfInvoices(repo, { ...query, status: "paid" })).toEqual({
      rows: [],
      page: 1,
      pages: 1,
      total: 0,
    });
  });
});

describe("the year's figures", () => {
  it("leave drafts out, and count overdue as outstanding too", async () => {
    const repo = new InMemoryInvoiceRepository([
      invoice(1, 1_000, "draft"),
      invoice(2, 2_000, "sent"),
      invoice(3, 4_000, "paid"),
      invoice(4, 8_000, "overdue"),
    ]);
    expect(await summary(repo)).toEqual({
      billed: 14_000,
      received: 4_000,
      outstanding: 10_000,
      overdue: 8_000,
      overdueCount: 1,
    });
  });
});
