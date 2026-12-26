import { describe, expect, it } from "vitest";
import { calculatorExamples } from "@/data/calculator-examples";
import { calculators } from "@/data/calculators";
import { VALUES_2026 } from "./values-2026";

describe("calculatorExamples", () => {
  const examples = calculatorExamples(VALUES_2026);

  it("has one for every calculator, and none left over", () => {
    expect(Object.keys(examples).sort()).toEqual(calculators.map(({ slug }) => slug).sort());
  });

  it("shows an amount and what it is made of, never an empty display", () => {
    for (const [slug, example] of Object.entries(examples)) {
      expect(example.value, slug).toMatch(/^R\$\s[\d.]+,\d{2}$/);
      expect(example.lines.length, slug).toBeGreaterThan(1);
    }
  });
});
