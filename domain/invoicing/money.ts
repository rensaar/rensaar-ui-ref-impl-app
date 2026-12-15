import { DomainError } from "./errors";

declare const brand: unique symbol;
/** An amount in Indian rupees, held as whole paise so sums never drift. */
export type Money = { readonly paise: number } & { readonly [brand]: "Money" };

/** ₹ 100 crore: anything larger on one invoice is a typing mistake. */
const MAX_PAISE = 100_00_00_000 * 100;

export function rupees(amount: number): Money {
  if (!Number.isFinite(amount)) throw new DomainError("amount-not-a-number");
  const paise = Math.round(amount * 100);
  if (paise <= 0) throw new DomainError("amount-not-positive");
  if (paise > MAX_PAISE) throw new DomainError("amount-too-large");
  return { paise } as Money;
}

export const toRupees = (m: Money): number => m.paise / 100;

export function sum(amounts: readonly Money[]): number {
  return amounts.reduce((s, m) => s + m.paise, 0) / 100;
}
