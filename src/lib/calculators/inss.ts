/**
 * What the INSS charges, on whichever table the caller is working with. The tables themselves, with
 * their dates and sources, are in `payroll-values.ts`.
 *
 * The site's calculators show educational estimates: the official amount is always the one assessed
 * by INSS/Receita Federal.
 */

import { roundToCentavos, truncateToCentavos } from "./money";
import type { InssTable, PayrollValues } from "./payroll-values";

/**
 * Progressive contribution of an employed insured worker, capped at the ceiling.
 * Each bracket applies only to the slice of the salary it contains.
 *
 * Every part is cut at the centavo, never rounded, because that is how eSocial works out what the
 * employer withholds (manual S-1.3, S-1200 item 5.2 and S-5001 item 2.13). The payslip therefore
 * adds up: see docs/research/2026-12-25-inss-truncation/.
 */
export function calculateEmployeeInss(monthlyGrossSalary: number, table: InssTable): number {
  const base = Math.min(Math.max(monthlyGrossSalary, 0), table.ceiling);
  let contribution = 0;
  let bracketFloor = 0;

  for (const bracket of table.brackets) {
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
export function contributionSalary(
  monthlyIncome: number,
  { minimumWage, inss }: PayrollValues,
): number {
  return Math.min(Math.max(monthlyIncome, minimumWage.amount), inss.ceiling);
}
