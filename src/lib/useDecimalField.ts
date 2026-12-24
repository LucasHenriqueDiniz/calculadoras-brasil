import { useState, type ChangeEvent } from "react";
import { parseBRNumber } from "./format";
import { groupThousands } from "./keypad";

/** The text a visitor typed, and the value the form was given for it. */
export interface TypedNumber {
  readonly text: string;
  readonly value: number;
}

/** A form's number as the field writes it: "1500,75". */
export function printDecimal(value: number): string {
  return (Number.isFinite(value) ? value : 0).toString().replace(".", ",");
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

/**
 * Reads a field that takes a Brazilian decimal: "1.500,75", "0,85" or "0.85".
 *
 * An emptied field stays empty while it is being typed in: printing the minimum there turned "25"
 * into "125". A number past a limit becomes the limit at once.
 */
export function readDecimal(raw: string, min = 0, max = Infinity): TypedNumber {
  const text = withoutLeadingZeros(raw.replace(/[^\d.,]/g, ""));
  const typed = parseBRNumber(text);
  const value = Math.min(max, Math.max(min, typed));
  return { text: text === "" || value === typed ? text : printDecimal(value), value };
}

/**
 * What a numeric field shows, and what its input and the page's keypad call. The thousands are
 * grouped ("5.000") except while the cursor is in the field, where a dot that appears on its own
 * would move it.
 */
export function useDecimalField(
  value: number,
  onChange: (n: number) => void,
  { min = 0, max = Infinity }: { min?: number; max?: number } = {},
) {
  const [typed, setTyped] = useState<TypedNumber | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const written = textInProgress(typed, value);
  const text = written ?? printDecimal(value);

  function enter(raw: string) {
    const next = readDecimal(raw, min, max);
    setTyped(next);
    onChange(next.value);
  }

  return {
    text,
    /** The text is the visitor's, still being written, and not the form's own value. */
    isWritten: written !== null,
    enter,
    leave: () => setTyped(null),
    input: {
      value: isFocused ? text : groupThousands(text),
      onChange: (event: ChangeEvent<HTMLInputElement>) => enter(event.target.value),
      onFocus: () => setIsFocused(true),
      onBlur: () => {
        setIsFocused(false);
        setTyped(null);
      },
    },
  };
}
