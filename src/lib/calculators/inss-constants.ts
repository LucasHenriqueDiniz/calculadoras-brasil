/**
 * INSS reference parameters used by the calculators.
 *
 * IMPORTANT: these are reference values and must be reviewed every time the
 * minimum wage and the contribution table are adjusted. The site's calculators
 * show educational estimates — the official amount is always the one assessed by
 * INSS/Receita Federal.
 *
 * Sources: Decreto 12.797/2025 for the minimum wage, and the INSS contribution
 * table under Portaria Interministerial MPS/MF nº 13/2026 for the brackets and
 * the ceiling: docs/research/2026-12-13-december-rates-check/.
 */

import { roundToCentavos, truncateToCentavos } from "./money";

/**
 * Base year of the table below. Shown alongside the estimates, and the year after which the pages
 * that use the table say it is out of date (`ReferenceYearNotice`).
 */
export const INSS_REFERENCE_YEAR = 2026;

/** National minimum wage for the reference year (floor of the contribution salary). */
export const MINIMUM_WAGE = 1621.0;

/** RGPS contribution-salary ceiling for the reference year. */
export const INSS_CEILING = 8475.55;

/**
 * Progressive contribution brackets for an employed insured worker.
 * `upTo` is the upper bound of the bracket; the rate applies only to the slice of
 * the salary that falls inside the bracket (marginal, not cumulative). The first
 * bracket ends at the minimum wage.
 *
 * Cross-check: at the ceiling the four parts add up to R$ 988,0914. The press prints that sum,
 * R$ 988,09; a payslip, which drops the fraction of each part, withholds R$ 988,07.
 */
export const INSS_EMPLOYEE_BRACKETS = [
  { upTo: MINIMUM_WAGE, rate: 0.075 },
  { upTo: 2902.84, rate: 0.09 },
  { upTo: 4354.27, rate: 0.12 },
  { upTo: INSS_CEILING, rate: 0.14 },
] as const;

/**
 * Progressive contribution of an employed insured worker, capped at the ceiling.
 * Each bracket applies only to the slice of the salary it contains.
 *
 * Every part is cut at the centavo, never rounded, because that is how eSocial works out what the
 * employer withholds (manual S-1.3, S-1200 item 5.2 and S-5001 item 2.13). The payslip therefore
 * adds up: see docs/research/2026-12-25-inss-truncation/.
 */
export function calculateEmployeeInss(monthlyGrossSalary: number): number {
  const base = Math.min(Math.max(monthlyGrossSalary, 0), INSS_CEILING);
  let contribution = 0;
  let bracketFloor = 0;

  for (const bracket of INSS_EMPLOYEE_BRACKETS) {
    if (base <= bracketFloor) break;
    const portion = Math.min(base, bracket.upTo) - bracketFloor;
    contribution += truncateToCentavos(portion * bracket.rate);
    bracketFloor = bracket.upTo;
  }

  return roundToCentavos(contribution);
}

/**
 * Contribution salary of a self-employed contributor: the declared income,
 * clamped between the floor (minimum wage) and the RGPS ceiling.
 */
export function contributionSalary(monthlyIncome: number): number {
  return Math.min(Math.max(monthlyIncome, MINIMUM_WAGE), INSS_CEILING);
}
