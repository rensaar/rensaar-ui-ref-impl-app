import { Fragment, type ReactNode } from "react";
import { slots } from "@/lib/messages";

/**
 * A message from the catalog with elements in its `{name}` slots, such as a
 * `<code>`. The sentence stays whole in the catalog. For plain values use
 * `fill()`.
 */
export function Sentence({
  message,
  values,
}: {
  message: string;
  values: Readonly<Record<string, ReactNode>>;
}) {
  return slots(message).map((part, i) => {
    if (i % 2 === 1 && !(part in values))
      throw new Error(`No value for {${part}} in "${message}"`);
    return <Fragment key={i}>{i % 2 === 1 ? values[part] : part}</Fragment>;
  });
}
