import type { CalculatorMeta } from "@/data/calculators";

/** Mint keys are about a salary and its taxes, cream keys about what a person spends. */
export const keyTone = (calculator: CalculatorMeta) =>
  calculator.category === "impostos" ? "key-mint" : "";
