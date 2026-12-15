/** Every way a rule can be broken. The words for each are the UI's to choose. */
export type DomainErrorCode =
  | "invalid-id"
  | "not-found"
  | "numbering-exhausted"
  | "missing-client"
  | "missing-project"
  | "due-before-issue"
  | "amount-not-a-number"
  | "amount-not-positive"
  | "amount-too-large"
  | "already-paid"
  | "not-sent"
  | "already-issued"
  | "not-owed";

/** The facts a refusal is about, such as the invoice's `id`. */
export type DomainErrorValues = Readonly<Record<string, string | number>>;

/** Why something was refused, as data: what a `DomainError` carries. */
export interface Refusal {
  readonly code: DomainErrorCode;
  readonly values: DomainErrorValues;
}

/**
 * A rule of the domain was broken. `code` says which and `values` about what;
 * `message` repeats them for logs. People read the catalog's words
 * (`refusal()` in lib/messages.ts), never `message`.
 */
export class DomainError extends Error implements Refusal {
  constructor(
    readonly code: DomainErrorCode,
    readonly values: DomainErrorValues = {},
  ) {
    super([code, ...Object.values(values)].join(" "));
    this.name = "DomainError";
  }
}
