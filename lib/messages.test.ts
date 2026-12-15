import { describe, expect, it } from "vitest";
import { DomainError } from "@/domain/invoicing";
import { fill, messages, pageTitle, plural, refusal } from "./messages";

describe("messages", () => {
  it("fills each slot, wherever it is", () => {
    expect(fill("{a} and {b}, then {a}", { a: "x", b: 2 })).toBe(
      "x and 2, then x",
    );
    expect(fill("No slots", {})).toBe("No slots");
  });
  it("throws on a slot without a value, rather than showing it", () => {
    expect(() => fill("Select {id}", {})).toThrow(/\{id\}/);
  });
  it("picks the form for the count", () => {
    const title = messages.invoices.confirmDelete.title;
    expect(plural(title, 1)).toBe("Delete 1 draft invoice?");
    expect(plural(title, 2)).toBe("Delete 2 draft invoices?");
    expect(plural(title, 0)).toBe("Delete 0 draft invoices?");
  });
  it("titles a page", () => {
    expect(pageTitle("Settings")).toBe("Settings · Rensaar reference app");
  });
  it("puts a refusal into words", () => {
    expect(
      refusal(new DomainError("already-paid", { id: "INV-2026-0001" })),
    ).toBe("INV-2026-0001 is already paid.");
  });
});
