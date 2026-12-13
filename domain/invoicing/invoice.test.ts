import { describe, expect, it } from "vitest";
import {
  canBeDeleted,
  DomainError,
  draftInvoice,
  invoiceId,
  markPaid,
  nextInvoiceId,
  rupees,
  sum,
  toRupees,
  type Invoice,
  type InvoiceStatus,
} from "./index";

const base = {
  id: invoiceId("INV-2026-0001"),
  client: "[CLIENT A]",
  project: "Plant layout",
  amount: rupees(4_82_500),
  issued: "2026-12-01",
  due: "2026-12-31",
};
const withStatus = (status: InvoiceStatus): Invoice => ({
  ...draftInvoice(base),
  status,
});

describe("money", () => {
  it("keeps paise exact", () => {
    expect(rupees(0.1).paise + rupees(0.2).paise).toBe(30);
    expect(sum([rupees(0.1), rupees(0.2)])).toBe(0.3);
    expect(toRupees(rupees(4_82_500.5))).toBe(4_82_500.5);
  });
  it.each([0, -5, Number.NaN, 100_00_00_001])("refuses %s", (n) => {
    expect(() => rupees(n)).toThrow(DomainError);
  });
});

describe("invoice numbers", () => {
  it("rejects anything else", () => {
    expect(() => invoiceId("INV-26-1")).toThrow(DomainError);
  });
  it("continue in the year and restart in a new one", () => {
    expect(nextInvoiceId(invoiceId("INV-2026-0143"), 2026)).toBe(
      "INV-2026-0144",
    );
    expect(nextInvoiceId(invoiceId("INV-2026-0143"), 2027)).toBe(
      "INV-2027-0001",
    );
    expect(nextInvoiceId(undefined, 2026)).toBe("INV-2026-0001");
  });
});

describe("an invoice", () => {
  it("starts as a draft", () => {
    expect(draftInvoice(base).status).toBe("draft");
  });
  it("can't be due before it is issued", () => {
    expect(() => draftInvoice({ ...base, due: "2026-11-30" })).toThrow(
      /before the issue date/,
    );
  });
  it("is paid only once sent or overdue", () => {
    expect(markPaid(withStatus("sent")).status).toBe("paid");
    expect(markPaid(withStatus("overdue")).status).toBe("paid");
    expect(() => markPaid(withStatus("draft"))).toThrow(/send it before/);
    expect(() => markPaid(withStatus("paid"))).toThrow(/already paid/);
  });
  it("is deleted only as a draft", () => {
    expect(canBeDeleted(withStatus("draft"))).toBe(true);
    for (const s of ["sent", "paid", "overdue"] as const) {
      expect(canBeDeleted(withStatus(s))).toBe(false);
    }
  });
});
