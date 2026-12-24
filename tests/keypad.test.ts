import { describe, expect, it } from "vitest";
import { groupThousands, pressKey, type WritingKey } from "../src/lib/keypad";
import { readDecimal } from "../src/lib/useDecimalField";

/** Presses the keys on a field that shows `text`, as the visitor finds it. */
function press(text: string, keys: WritingKey[]) {
  return keys.reduce((current, key, index) => pressKey(current, key, index === 0), text);
}

describe("the on-screen keypad", () => {
  it("replaces the example with the first digit and adds the next ones", () => {
    expect(press("5000", ["7", "3", "4", "5", ",", "6", "7"])).toBe("7345,67");
  });

  it("starts a decimal below one from the comma", () => {
    expect(press("5000", [",", "8", "5"])).toBe("0,85");
  });

  it("takes one comma only", () => {
    expect(press("", ["1", ",", "5", ",", "2"])).toBe("1,52");
  });

  it("deletes from what is there, also as the first key", () => {
    expect(press("5000", ["delete"])).toBe("500");
    expect(press("5", ["delete", "delete"])).toBe("");
  });

  it("clears the field", () => {
    expect(press("5000", ["clear"])).toBe("");
  });

  it("does not pile zeros at the start", () => {
    expect(press("", ["00", "0", "7"])).toBe("7");
  });

  it("stops at nine digits before the comma", () => {
    expect(press("", ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"])).toBe("123456789");
  });

  it("goes on from a decimal typed with a dot on another keyboard", () => {
    expect(pressKey("9.7", "5", false)).toBe("9,75");
    expect(pressKey("1.500,7", "5", false)).toBe("1500,75");
    expect(pressKey("1.500", "0", false)).toBe("15000");
  });

  it("writes what the field reads as the same amount", () => {
    expect(readDecimal(press("5000", ["7", "3", "4", "5", ",", "6", "7"])).value).toBe(7345.67);
  });
});

describe("groupThousands", () => {
  it.each([
    ["5000", "5.000"],
    ["1234567,89", "1.234.567,89"],
    ["999", "999"],
    ["1500,", "1.500,"],
    ["", ""],
    ["0,80423", "0,80423"],
    ["9.7", "9.7"],
  ])("writes %s as %s", (text, grouped) => {
    expect(groupThousands(text)).toBe(grouped);
  });

  it("is read back as the same amount", () => {
    expect(readDecimal(groupThousands("87345,67")).value).toBe(87345.67);
    expect(readDecimal(groupThousands("5000")).value).toBe(5000);
  });
});
