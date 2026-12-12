import { describe, expect, it } from "vitest";
import {
  readDecimal,
  readNumber,
  textInProgress,
  type TypedNumber,
} from "../src/lib/useDecimalField";

/**
 * Types into a controlled field the way React does it: each key lands on the text the last render
 * showed, the reading goes to the form, and the next render shows what `textInProgress` allows.
 * `hold` is what the page does with the number before storing it.
 */
function typeInto(
  keys: string,
  read: (raw: string) => TypedNumber,
  { hold = (n: number) => n, separator = "," } = {},
) {
  let value = 0;
  let typed: TypedNumber | null = { text: "", value };
  const shown = () => textInProgress(typed, value) ?? value.toString().replace(".", separator);

  for (const key of keys) {
    typed = read(shown() + key);
    value = hold(typed.value);
  }
  return { value, shown: shown() };
}

describe("a currency field, typed one key at a time", () => {
  // Every one of these lost its separator: the salary became 150075, the tariff 85.
  it.each([
    ["1500,75", 1500.75],
    ["1.500,75", 1500.75],
    ["10.500", 10500],
    ["1.234.567,89", 1234567.89],
    ["0,85", 0.85],
    ["0.855", 0.855],
    ["5,89", 5.89],
    ["5.89", 5.89],
    [",85", 0.85],
  ])("reads %s as %d and leaves it as typed", (keys, expected) => {
    expect(typeInto(keys, readDecimal)).toEqual({ value: expected, shown: keys });
  });

  it("drops a letter instead of zeroing the amount", () => {
    expect(typeInto("15a00", readDecimal)).toEqual({ value: 1500, shown: "1500" });
  });

  it("drops the zero an empty form printed before the visitor typed", () => {
    expect(readDecimal("05")).toEqual({ text: "5", value: 5 });
  });

  it("reads an emptied field as zero and leaves it empty", () => {
    expect(readDecimal("")).toEqual({ text: "", value: 0 });
  });
});

describe("a native number field, typed one key at a time", () => {
  const years = (raw: string) => readNumber(raw, 1, 40);

  // "Anos até aposentadoria" printed its minimum when emptied, so 25 was typed after a 1 and the
  // 125 that made was cut to 40.
  it("does not put the minimum in front of the first digit", () => {
    expect(typeInto("25", years, { separator: "." })).toEqual({ value: 25, shown: "25" });
  });

  it("holds the minimum while the field is empty", () => {
    expect(years("")).toEqual({ text: "", value: 1 });
  });

  it("shows the limit as soon as a number passes it", () => {
    expect(typeInto("45", years, { separator: "." })).toEqual({ value: 40, shown: "40" });
  });

  it("keeps the decimals", () => {
    expect(typeInto("7.25", (raw) => readNumber(raw, 0, 20), { separator: "." })).toEqual({
      value: 7.25,
      shown: "7.25",
    });
  });
});

describe("textInProgress", () => {
  const typed: TypedNumber = { text: "0,", value: 0 };

  it("gives way when the form's value moves for another reason", () => {
    expect(textInProgress(typed, 0)).toBe("0,");
    expect(textInProgress(typed, 0.76)).toBeNull();
  });

  it("gives way when the page stores something other than what was typed", () => {
    const wholeUnits = { hold: Math.floor, separator: "." };
    expect(typeInto("2.5", (raw) => readNumber(raw, 1), wholeUnits)).toEqual({
      value: 2,
      shown: "2",
    });
  });

  it("is null once the field is left", () => {
    expect(textInProgress(null, 0)).toBeNull();
  });
});
