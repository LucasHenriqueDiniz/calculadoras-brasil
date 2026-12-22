import { createElement, type ComponentType, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReferenceYearNotice } from "../src/components/calculator/ReferenceYearNotice";
import { Footer } from "../src/components/layout/Footer";
import { yearAfterReference, yearInBrasilia } from "../src/lib/reference-year";

// The footer's links need a router around them, and the year does not.
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children?: ReactNode }) => createElement("a", null, children),
}));

afterEach(() => {
  vi.useRealTimers();
});

function renderOn(date: string, component: ComponentType): string {
  vi.useFakeTimers({ now: new Date(date), toFake: ["Date"] });
  return renderToString(createElement(component));
}

describe("yearInBrasilia", () => {
  it("turns at midnight in Brasília, which is 03:00 UTC", () => {
    expect(yearInBrasilia(new Date("2027-01-01T02:59:59Z"))).toBe(2026);
    expect(yearInBrasilia(new Date("2027-01-01T03:00:00Z"))).toBe(2027);
  });

  it("does not follow the timezone the date was written in", () => {
    // Already 1 January in Lisbon and still 31 December in Brasília.
    expect(yearInBrasilia(new Date("2027-01-01T01:00:00+00:00"))).toBe(2026);
    // Still 31 December in Rio Branco and already 1 January in Brasília.
    expect(yearInBrasilia(new Date("2026-12-31T23:00:00-05:00"))).toBe(2027);
  });
});

describe("yearAfterReference", () => {
  it("is null up to the last second of the reference year", () => {
    expect(yearAfterReference(2026, new Date("2026-12-22T12:00:00-03:00"))).toBeNull();
    expect(yearAfterReference(2026, new Date("2026-12-31T23:59:59-03:00"))).toBeNull();
  });

  it("is the current year from the first second after it", () => {
    expect(yearAfterReference(2026, new Date("2027-01-01T00:00:00-03:00"))).toBe(2027);
    expect(yearAfterReference(2026, new Date("2029-06-15T12:00:00-03:00"))).toBe(2029);
  });

  it("is null when the table is ahead of the date", () => {
    expect(yearAfterReference(2027, new Date("2026-12-31T12:00:00-03:00"))).toBeNull();
  });
});

// What a component renders first is what hydration compares with the prerendered HTML, so it must
// not depend on the day the page is opened.
describe("first render after the year turns", () => {
  it("keeps the build year in the footer", () => {
    const html = renderOn("2031-01-05T12:00:00-03:00", Footer);
    expect(html).toContain(`© ${__BUILD_YEAR__} Calcule Brasil.`);
    expect(html).toBe(renderOn("2026-12-22T12:00:00-03:00", Footer));
  });

  it("leaves the outdated-values notice out", () => {
    expect(renderOn("2031-01-05T12:00:00-03:00", ReferenceYearNotice)).toBe("");
  });
});
