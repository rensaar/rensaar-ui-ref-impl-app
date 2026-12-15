import en from "@/messages/en.json" with { type: "json" };
import type { DomainErrorCode, Refusal } from "@/domain/invoicing";

/**
 * The app's words, from one catalog per language (messages/en.json). Every
 * string a person reads comes from here, never from a literal in the code, so
 * the wording can be read, checked and changed in one place. Words built into
 * a library component (ThemeSwitch, SkipLink) stay the library's.
 */
export const messages = en;

/** A message that depends on a count. */
export interface Plural {
  one: string;
  other: string;
}

type Values = Readonly<Record<string, string | number>>;

/** A message cut at its `{name}` slots: text and slot names, in turn. */
export function slots(message: string): string[] {
  return message.split(/\{(\w+)\}/);
}

/** A message with its `{name}` slots filled. A slot without a value throws. */
export function fill(message: string, values: Values): string {
  return slots(message)
    .map((part, i) => {
      if (i % 2 === 0) return part;
      const value = values[part];
      if (value === undefined)
        throw new Error(`No value for {${part}} in "${message}"`);
      return String(value);
    })
    .join("");
}

/** The form of a message for this count, with `{count}` filled. */
export function plural(message: Plural, count: number): string {
  return fill(count === 1 ? message.one : message.other, { count });
}

/** A page's browser title: the page, then the app. One format for all. */
export function pageTitle(page: string): string {
  return `${page} · ${messages.app.name}`;
}

// Typed by the domain's codes: a new rule without words fails the typecheck.
const refusals: Record<DomainErrorCode, string> = messages.refusals;

/** Why the domain refused something, in words. */
export function refusal({ code, values }: Refusal): string {
  return fill(refusals[code], values);
}
