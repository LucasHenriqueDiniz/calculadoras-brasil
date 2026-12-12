import { useState, type ChangeEvent } from "react";
import { parseBRNumber } from "./format";

/** The text a visitor typed, and the value the form was given for it. */
export interface TypedNumber {
  readonly text: string;
  readonly value: number;
}

/**
 * The text to keep in a numeric field, or null when the field should print its value.
 *
 * A form holds numbers, and a number cannot hold text that is still on its way to being one:
 * "1500," is 1500. The fields used to print their value after every key, so the comma was gone
 * before the next digit arrived and a salary typed as "1500,75" was calculated as R$ 150.075.
 * The typed text stays for as long as the form still holds the value that text produced. Anything
 * else that moves the value (a reset, an ANEEL lookup, a page that rounds) puts the value back.
 */
export function textInProgress(typed: TypedNumber | null, value: number): string | null {
  return typed !== null && typed.value === value ? typed.text : null;
}

const withoutLeadingZeros = (text: string) => text.replace(/^0+(?=\d)/, "");

/** Reads a text field that takes a Brazilian decimal: "1.500,75", "0,85" or "0.85". */
export function readDecimal(raw: string, min = 0): TypedNumber {
  const text = withoutLeadingZeros(raw.replace(/[^\d.,]/g, ""));
  return { text, value: Math.max(min, parseBRNumber(text)) };
}

/**
 * Reads an `<input type="number">`, whose value is "9.5" whatever separator the visitor typed, and
 * "" when the field is empty. An emptied field stays empty while it is being typed in: printing the
 * minimum there turned "25" into "125". A number past a limit becomes the limit at once.
 */
export function readNumber(raw: string, min: number, max = Infinity): TypedNumber {
  const typed = Number(raw);
  const value = Math.min(max, Math.max(min, Number.isFinite(typed) ? typed : 0));
  const text = raw === "" || value === typed ? withoutLeadingZeros(raw) : String(value);
  return { text, value };
}

/** The `value`, `onChange` and `onBlur` of a text input that holds a Brazilian decimal. */
export function useDecimalField(value: number, onChange: (n: number) => void, min = 0) {
  const [typed, setTyped] = useState<TypedNumber | null>(null);
  const printed = (Number.isFinite(value) ? value : 0).toString().replace(".", ",");

  return {
    value: textInProgress(typed, value) ?? printed,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      const next = readDecimal(event.target.value, min);
      setTyped(next);
      onChange(next.value);
    },
    onBlur: () => setTyped(null),
  };
}
