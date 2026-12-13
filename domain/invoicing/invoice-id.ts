import { DomainError } from "./errors";

declare const brand: unique symbol;
/** An invoice number, `INV-<year>-<4 digits>`, e.g. `INV-2026-0143`. */
export type InvoiceId = string & { readonly [brand]: "InvoiceId" };

const PATTERN = /^INV-(\d{4})-(\d{4})$/;

export function isInvoiceId(value: string): value is InvoiceId {
  return PATTERN.test(value);
}

export function invoiceId(value: string): InvoiceId {
  if (!isInvoiceId(value)) {
    throw new DomainError("invalid-id", `"${value}" is not an invoice number.`);
  }
  return value;
}

/** The number after `last` in the same year, or the first of a new year. */
export function nextInvoiceId(
  last: InvoiceId | undefined,
  year: number,
): InvoiceId {
  const match = last ? PATTERN.exec(last) : null;
  const n = match && Number(match[1]) === year ? Number(match[2]) + 1 : 1;
  if (n > 9999)
    throw new DomainError(
      "numbering-exhausted",
      `No invoice numbers left in ${String(year)}.`,
    );
  return `INV-${String(year)}-${String(n).padStart(4, "0")}` as InvoiceId;
}
