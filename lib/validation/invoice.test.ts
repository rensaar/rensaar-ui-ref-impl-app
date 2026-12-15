import { describe, expect, it } from "vitest";
import { firstErrors, newInvoiceSchema } from "./invoice";

const form = {
  client: "[CLIENT A]",
  project: "Plant layout",
  amount: "4,82,500",
  gstRate: "18",
  supply: "intra",
  billing: "one-off",
  due: "2027-01-31",
  periodStart: "2026-12-01",
  periodEnd: "2026-12-31",
  reverseCharge: false,
  emailCopy: false,
};

/** The fields refused when these values are sent. */
function refused(change: Partial<Record<keyof typeof form, unknown>>) {
  const result = newInvoiceSchema.safeParse({ ...form, ...change });
  return result.success ? [] : Object.keys(firstErrors(result.error));
}

describe("a new invoice's form", () => {
  it.each([
    ["4,82,500", 482_500],
    ["₹ 4,82,500.50", 482_500.5],
    [" 5000 ", 5_000],
  ])("reads the amount %j", (amount, rupees) => {
    expect(newInvoiceSchema.parse({ ...form, amount }).amount).toBe(rupees);
  });

  it.each(["", "five", "12 rupees", "0", "-5"])(
    "refuses the amount %j",
    (amount) => {
      expect(refused({ amount })).toEqual(["amount"]);
    },
  );

  it("refuses a service period that ends before it starts", () => {
    expect(refused({ periodEnd: "2026-11-30" })).toEqual(["periodEnd"]);
    expect(refused({ periodEnd: form.periodStart })).toEqual([]);
  });
});
