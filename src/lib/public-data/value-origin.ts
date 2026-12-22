/** Where the value in a field that a public source can fill came from. */
export type ValueOrigin = "manual" | "public";

/**
 * Whether the visitor typed the value a field was saved with, so that opening the page leaves it
 * alone.
 *
 * The origin is saved beside the value and answers this by itself. A value saved before 2026-12-22
 * has none, and is judged by what it can be: the page's own example or an answer from the source
 * (`notTyped`), or else something the visitor typed.
 */
export function isTypedValue(
  origin: ValueOrigin | null | undefined,
  value: number,
  notTyped: readonly number[],
): boolean {
  return origin ? origin === "manual" : !notTyped.includes(value);
}
