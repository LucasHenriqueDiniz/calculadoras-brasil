import { describe, expect, it } from "vitest";
import {
  formatLongDate,
  formatMonth,
  formatPercent,
  formatShortDate,
  parseBRNumber,
} from "../src/lib/format";

describe("formatLongDate", () => {
  it("writes the date out the way a visitor reads it", () => {
    expect(formatLongDate("2026-10-18")).toBe("18 de outubro de 2026");
  });

  // West of Greenwich, midnight UTC is still the day before; this runs in
  // whatever zone the machine is in, which is how the bug would show.
  it("keeps the calendar date in any time zone", () => {
    expect(formatLongDate("2026-01-01")).toBe("1 de janeiro de 2026");
  });
});

describe("formatShortDate", () => {
  // The ANP week ending 10/10/2026 showed as "09/10/2026" in Brasília.
  it("keeps a source's calendar day in any time zone", () => {
    expect(formatShortDate("2026-10-10")).toBe("10/10/2026");
  });
});

describe("formatPercent", () => {
  it("writes the decimal comma, with one decimal unless told otherwise", () => {
    expect(formatPercent(55.19)).toBe("55,2%");
    expect(formatPercent(7.3, 2)).toBe("7,30%");
    expect(formatPercent(33.7, 0)).toBe("34%");
  });
});

describe("formatMonth", () => {
  it("names the first and the last month", () => {
    expect([formatMonth(1), formatMonth(12)]).toEqual(["janeiro", "dezembro"]);
  });
});

describe("parseBRNumber", () => {
  it.each([
    ["1.234,56", 1234.56],
    ["R$ 1.234,56", 1234.56],
    ["1234.56", 1234.56],
    ["1.234", 1234],
    ["1.234.567", 1234567],
    ["0,855", 0.855],
    // A tariff per kWh has three decimals, and no thousands group follows a lone zero.
    ["0.855", 0.855],
    ["", 0],
    ["abc", 0],
  ])("reads %s as %d", (raw, expected) => {
    expect(parseBRNumber(raw)).toBe(expected);
  });
});
