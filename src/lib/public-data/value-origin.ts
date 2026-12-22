/**
 * Where the value in a field that a public source can fill came from: typed for the state and the
 * distributor on screen, or the source's to replace.
 */
export type ValueOrigin = "manual" | "public";

/**
 * Whether the visitor typed the value a field was saved with, so that opening the page leaves it
 * alone.
 *
 * The origin is saved beside the value and answers this by itself. A value saved before 2026-12-22
 * has none, and is judged by what it can be: the page's own example or an answer from the source
 * (`notTyped`), or else something the visitor typed. An emptied field reads as zero, which no one
 * pays, so it is never something to keep.
 */
export function isTypedValue(
  origin: ValueOrigin | null | undefined,
  value: number,
  notTyped: readonly number[],
): boolean {
  if (value === 0) return false;
  return origin ? origin === "manual" : !notTyped.includes(value);
}
