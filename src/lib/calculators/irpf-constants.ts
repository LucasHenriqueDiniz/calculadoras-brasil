/**
 * IRPF reference parameters used by the calculators.
 *
 * IMPORTANT: these are reference values and must be reviewed every time Receita
 * Federal publishes a new incidence table or the legislature changes the
 * reduction. The site's calculators show educational estimates — the official
 * amount is always the one assessed by Receita Federal.
 *
 * Figures, sources and the arithmetic that cross-checks them:
 * docs/research/2026-09-04-irpf-2026-table/research.md
 *
 * ⚠️ The monthly figures are NOT the annual ones divided by twelve, and the
 * monthly reduction is not the annual one divided by twelve either. Receita
 * Federal publishes the two tables separately and Lei 15.270/2025 states the two
 * reductions separately; the parcels alone give it away (R$ 908,73 is not
 * R$ 10.904,66 / 12). Every symbol below therefore says which axis it belongs
 * to, and nothing here converts between them. Three calculators each held their
 * own copy of these rules and each was wrong in a different way — the
 * duplication was the defect, the wrong figures were its symptom.
 */

import type { PublishedValue } from "./payroll-values";

/**
 * The ano-calendário of the annual return: income of 2026, declared in 2027. The annual calculators
 * stay on it after the year turns. The monthly withholding follows the date of the payment instead.
 */
export const IRPF_REFERENCE_YEAR = 2026;

/** Since when the monthly table applies. The law gives it no last day. */
export const IRPF_MONTHLY_TABLE_SOURCE: PublishedValue = {
  from: "2025-05-01",
  act: "Lei 11.482/2007, art. 1º",
  sourceUrl: "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/lei/l11482.htm",
};

/** The same for the monthly reduction. */
export const MONTHLY_REDUCTION_SOURCE: PublishedValue = {
  from: "2026-01-01",
  act: "Lei 15.270/2025",
  sourceUrl: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm",
};

/** One row of an incidence table: its upper bound, its rate, its parcela a deduzir. */
export interface IrpfBracket {
  readonly upTo: number;
  readonly rate: number;
  readonly deduction: number;
}

/**
 * Official monthly incidence table, Receita Federal. In force since May 2025 (Lei 11.482/2007, art.
 * 1º, in the wording of Lei 15.191/2025), and the monthly reduction further down since January 2026
 * (Lei 9.250/1995, art. 3º-A). Neither law sets an end date, so both go on in 2027 until another
 * one changes them: docs/research/2026-12-26-payroll-values-2027/research.md.
 *
 * Each bracket carries only its upper bound. The shape that paired a `max` with
 * the next bracket's `min` needed two numbers to agree, and they did not — every
 * base in between matched no bracket at all and fell through to a fallback.
 */
export const IRPF_MONTHLY_TABLE: readonly IrpfBracket[] = [
  { upTo: 2428.8, rate: 0.0, deduction: 0 },
  { upTo: 2826.65, rate: 0.075, deduction: 182.16 },
  { upTo: 3751.05, rate: 0.15, deduction: 394.16 },
  { upTo: 4664.68, rate: 0.225, deduction: 675.49 },
  { upTo: Infinity, rate: 0.275, deduction: 908.73 },
];

/**
 * Official annual incidence table for ano-calendário 2026 (exercício 2027),
 * Receita Federal. Same row shape and same reason for it as the monthly table.
 */
export const IRPF_ANNUAL_TABLE_2026: readonly IrpfBracket[] = [
  { upTo: 29145.6, rate: 0.0, deduction: 0 },
  { upTo: 33919.8, rate: 0.075, deduction: 2185.92 },
  { upTo: 45012.6, rate: 0.15, deduction: 4729.91 },
  { upTo: 55976.16, rate: 0.225, deduction: 8105.85 },
  { upTo: Infinity, rate: 0.275, deduction: 10904.66 },
];

/** Dependant allowance per month, from the monthly table page. */
export const DEDUCTION_PER_DEPENDENT_MONTHLY = 189.59;

/** Dependant allowance per year, from the annual table page. */
export const DEDUCTION_PER_DEPENDENT_ANNUAL = 2275.08;

/** Annual ceiling on despesas com instrução. The legislation states no monthly one. */
export const MAX_DEDUCTION_EDUCATION_ANNUAL = 3561.5;

/** Desconto simplificado, annual: 20% of gross income, from the annual table page. */
export const SIMPLIFIED_DEDUCTION_RATE_ANNUAL = 0.2;

/** Annual ceiling on that discount. */
export const MAX_SIMPLIFIED_DEDUCTION_ANNUAL = 17640.0;

/**
 * SOURCED — the desconto simplificado mensal, a flat amount and not a ceiling on
 * a percentage. Lei 9.250/1995, art. 4º, § 2º (wording of Lei 14.663/2023, art.
 * 6º): "desconto simplificado mensal, correspondente a 25% (vinte e cinco por
 * cento) do valor máximo da faixa com alíquota zero da tabela progressiva mensal,
 * caso seja mais benéfico ao contribuinte". 25% of R$ 2.428,80 is R$ 607,20,
 * which is also the "Limite do desconto simplificado" the Receita's monthly table
 * prints (fetches/receita-federal-tabelas-2026.md). It is NOT the annual figure
 * divided by twelve (17.640,00 / 12 = 1.470,00).
 *
 * This used to be read as `min(20% × gross, R$ 607,20)`, carrying the ANNUAL 20%
 * across. The statute has no percentage of income in it, and the two readings
 * never withheld different amounts — below R$ 3.036 both leave the base inside
 * the exemption — so dropping the 20% changes no tax, only a base nobody renders.
 */
export const SIMPLIFIED_DEDUCTION_MONTHLY = 607.2;

// Lei 15.270/2025, monthly reduction (Art. 3º-A). Applied to the tax the table
// produces rather than changing the brackets, which is why no table expresses it.
export const MONTHLY_REDUCTION_FULL_UP_TO = 5000.0;
const MONTHLY_REDUCTION_FULL_AMOUNT = 312.89;
export const MONTHLY_REDUCTION_PHASE_OUT_UP_TO = 7350.0;
const MONTHLY_REDUCTION_PHASE_OUT_BASE = 978.62;
const MONTHLY_REDUCTION_PHASE_OUT_RATE = 0.133145;

// Lei 15.270/2025, annual reduction (Art. 11-A). A different statute band with
// different constants, not the monthly one multiplied by twelve.
const ANNUAL_REDUCTION_FULL_UP_TO = 60000.0;
const ANNUAL_REDUCTION_FULL_AMOUNT = 2694.15;
const ANNUAL_REDUCTION_PHASE_OUT_UP_TO = 88200.0;
const ANNUAL_REDUCTION_PHASE_OUT_BASE = 8429.73;
const ANNUAL_REDUCTION_PHASE_OUT_RATE = 0.095575;

/**
 * Finds the rate bracket that applies to a monthly assessable base.
 * Total by construction: the last bracket has no upper bound, so every
 * non-negative base matches exactly one.
 */
export function findMonthlyTaxBracket(monthlyBase: number): IrpfBracket {
  return findBracket(IRPF_MONTHLY_TABLE, monthlyBase);
}

/**
 * Finds the rate bracket that applies to an annual assessable base.
 * Total by construction, the same way the monthly lookup is.
 */
export function findAnnualTaxBracket(annualBase: number): IrpfBracket {
  return findBracket(IRPF_ANNUAL_TABLE_2026, annualBase);
}

/**
 * Monthly reduction of Lei 15.270/2025.
 *
 * ⚠️ The coefficient applies to gross monthly income, not to the calculation
 * base — Receita Federal's own worked example is explicit about it, and applying
 * it to the base instead is silent and wrong.
 *
 * Capped at the tax the table produced, so it can zero the withholding but never
 * turn it into a refund.
 */
export function monthlyReductionLei15270(grossMonthlyIncome: number, taxFromTable: number): number {
  if (grossMonthlyIncome <= MONTHLY_REDUCTION_FULL_UP_TO) {
    return Math.min(MONTHLY_REDUCTION_FULL_AMOUNT, taxFromTable);
  }

  if (grossMonthlyIncome <= MONTHLY_REDUCTION_PHASE_OUT_UP_TO) {
    const reduction =
      MONTHLY_REDUCTION_PHASE_OUT_BASE - MONTHLY_REDUCTION_PHASE_OUT_RATE * grossMonthlyIncome;
    return Math.min(Math.max(reduction, 0), taxFromTable);
  }

  return 0;
}

/**
 * Annual reduction of Lei 15.270/2025.
 *
 * ⚠️ The coefficient applies to gross taxable income, not to the calculation
 * base — the same trap the monthly reduction sets.
 *
 * The first band is written "até R$ 2.694,15 (de modo que o imposto devido seja
 * zero)". R$ 2.694,15 is exactly the tax due at R$ 60.000 under the simplified
 * discount, so it zeroes that case by construction. It is a cap, not a promise:
 * an itemised return at the same income can still owe the difference.
 */
export function annualReductionLei15270(grossAnnualIncome: number, taxFromTable: number): number {
  if (grossAnnualIncome <= ANNUAL_REDUCTION_FULL_UP_TO) {
    return Math.min(ANNUAL_REDUCTION_FULL_AMOUNT, taxFromTable);
  }

  if (grossAnnualIncome <= ANNUAL_REDUCTION_PHASE_OUT_UP_TO) {
    const reduction =
      ANNUAL_REDUCTION_PHASE_OUT_BASE - ANNUAL_REDUCTION_PHASE_OUT_RATE * grossAnnualIncome;
    return Math.min(Math.max(reduction, 0), taxFromTable);
  }

  return 0;
}

/**
 * The lookup itself, written once and reached only through the two bound
 * wrappers above. Taking the table as a parameter here keeps one body; keeping
 * that parameter off the exported surface keeps a caller from pairing a monthly
 * base with the annual table, which is the mistake this module exists to prevent.
 */
function findBracket(table: readonly IrpfBracket[], base: number): IrpfBracket {
  if (base <= 0) {
    return { upTo: Infinity, rate: 0, deduction: 0 };
  }

  for (const bracket of table) {
    if (base <= bracket.upTo) {
      return bracket;
    }
  }

  // Unreachable while the last bracket's upTo is Infinity. Throwing rather than
  // returning a rate keeps a future edit to that row from silently charging 0%.
  throw new Error("IRPF bracket table does not cover the assessable base");
}
