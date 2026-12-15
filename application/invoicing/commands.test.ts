import { describe, expect, it } from "vitest";
import {
  draftInvoice,
  invoiceId,
  rupees,
  type Invoice,
} from "@/domain/invoicing";
import { InMemoryInvoiceRepository } from "@/infrastructure/in-memory-invoice-repository";
import {
  createDraft,
  deleteDrafts,
  markPaidMany,
  sendReminder,
} from "./commands";
import type { InvoicingDeps, ReminderNotifier } from "./ports";
import { summary } from "./queries";

function invoice(n: number, status: Invoice["status"]): Invoice {
  return {
    ...draftInvoice({
      id: invoiceId(`INV-2026-${String(n).padStart(4, "0")}`),
      client: "[CLIENT A]",
      project: "Plant layout",
      amount: rupees(1_000 * n),
      issued: "2026-12-01",
      due: "2026-12-31",
    }),
    status,
  };
}

function setup() {
  const sent: string[] = [];
  const notifier: ReminderNotifier = { send: async (to) => void sent.push(to) };
  const repo = new InMemoryInvoiceRepository([
    invoice(1, "draft"),
    invoice(2, "sent"),
    invoice(3, "paid"),
    invoice(4, "overdue"),
  ]);
  const deps: InvoicingDeps = {
    invoices: repo,
    notifier,
    today: () => "2026-12-13",
  };
  return { deps, repo, sent };
}

describe("use cases", () => {
  it("number a new draft after the last invoice", async () => {
    const { deps, repo } = setup();
    const out = await createDraft(deps, {
      client: "[CLIENT B]",
      project: "Yield study",
      amountInRupees: 5_000,
      due: "2027-01-12",
    });
    expect(out).toEqual({ ok: true, value: "INV-2026-0005" });
    expect((await repo.get(invoiceId("INV-2026-0005")))?.status).toBe("draft");
  });

  it("refuse a draft the domain rejects, saving nothing", async () => {
    const { deps, repo } = setup();
    const out = await createDraft(deps, {
      client: "[CLIENT B]",
      project: "Yield study",
      amountInRupees: 0,
      due: "2027-01-12",
    });
    expect(out.ok).toBe(false);
    expect(await repo.all()).toHaveLength(4);
  });

  it("delete drafts only, and say why the others stay", async () => {
    const { deps, repo } = setup();
    const res = await deleteDrafts(deps, [
      "INV-2026-0001",
      "INV-2026-0002",
      "INV-2099-9999",
    ]);
    expect(res.done).toEqual(["INV-2026-0001"]);
    expect(res.refused.map((r) => r.id)).toEqual([
      "INV-2026-0002",
      "INV-2099-9999",
    ]);
    expect(res.refused.map((r) => r.reason.code)).toEqual([
      "already-issued",
      "not-found",
    ]);
    expect(await repo.all()).toHaveLength(3);
  });

  it("mark only payable invoices paid, and the figures follow", async () => {
    const { deps, repo } = setup();
    const res = await markPaidMany(deps, [
      "INV-2026-0001",
      "INV-2026-0002",
      "INV-2026-0004",
    ]);
    expect(res.done).toEqual(["INV-2026-0002", "INV-2026-0004"]);
    expect(res.refused).toHaveLength(1);
    expect(res.refused[0]?.reason).toMatchObject({
      code: "not-sent",
      values: { id: "INV-2026-0001" },
    });
    const s = await summary(repo);
    expect(s.outstanding).toBe(0);
    expect(s.received).toBe(2_000 + 3_000 + 4_000);
  });

  it("remind only about money still owed", async () => {
    const { deps, sent } = setup();
    expect(
      (
        await sendReminder(deps, {
          id: "INV-2026-0004",
          email: "a@example.com",
          subject: "Reminder",
          message: "Please pay.",
        })
      ).ok,
    ).toBe(true);
    expect(
      (
        await sendReminder(deps, {
          id: "INV-2026-0003",
          email: "a@example.com",
          subject: "Reminder",
          message: "Please pay.",
        })
      ).ok,
    ).toBe(false);
    expect(sent).toEqual(["a@example.com"]);
  });
});
