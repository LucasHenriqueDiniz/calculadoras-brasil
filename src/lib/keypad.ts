/** The keys that write in a field. The other keys of the keypad move between fields. */
export type WritingKey =
  "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "00" | "," | "delete" | "clear";

/** Past this many digits before the comma, an amount is a typing accident. */
const MAX_WHOLE_DIGITS = 9;

/**
 * The text of a field after a key of the on-screen keypad.
 *
 * `isFresh` is a field nobody typed in since it was chosen: the first digit replaces the example
 * that is there, the way a calculator starts a new number, and only then do digits add up.
 */
export function pressKey(text: string, key: WritingKey, isFresh: boolean): string {
  if (key === "clear") return "";
  // Another keyboard may have left a dot: between thousands it goes, before a decimal it becomes the
  // comma, which is all this keypad knows.
  const isGrouped = text.includes(",") || /^[1-9]\d{0,2}(\.\d{3})+$/.test(text);
  const current = isGrouped ? text.replaceAll(".", "") : text.replace(".", ",");
  if (key === "delete") return current.slice(0, -1);

  const start = isFresh ? "" : current;
  if (key === ",") return start.includes(",") ? start : `${start || "0"},`;

  const whole = start.split(",")[0];
  if (!start.includes(",") && whole.length + key.length > MAX_WHOLE_DIGITS) return start;
  return `${start}${key}`.replace(/^0+(?=\d)/, "");
}

/** "1234567,8" as "1.234.567,8". Text that already carries a dot is left as it was typed. */
export function groupThousands(text: string): string {
  if (text.includes(".")) return text;
  const [whole, ...rest] = text.split(",");
  return [whole.replace(/\B(?=(\d{3})+$)/g, "."), ...rest].join(",");
}
