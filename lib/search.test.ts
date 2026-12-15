import { describe, expect, it } from "vitest";
import { invoiceSearch, parseInvoiceQuery } from "./search";

const DEFAULTS = { status: "all", sort: "due", order: "descending", page: 1 };

describe("the invoice list's URL", () => {
  it("survives a round trip", () => {
    const query = {
      status: "overdue",
      sort: "amount",
      order: "ascending",
      page: 3,
    } as const;
    const url = new URLSearchParams(invoiceSearch(query));
    expect(parseInvoiceQuery(Object.fromEntries(url))).toEqual(query);
  });

  it("leaves the defaults out", () => {
    expect(invoiceSearch(parseInvoiceQuery({}))).toBe("");
  });

  it("falls back on values it doesn't know", () => {
    expect(
      parseInvoiceQuery({ status: "lost", sort: "paise", order: "up" }),
    ).toEqual(DEFAULTS);
  });

  it.each(["0", "-1", "1.5", "two", ""])("reads page %j as 1", (page) => {
    expect(parseInvoiceQuery({ page }).page).toBe(1);
  });

  it("takes the first of a repeated parameter", () => {
    expect(parseInvoiceQuery({ status: ["paid", "sent"] }).status).toBe("paid");
  });
});
