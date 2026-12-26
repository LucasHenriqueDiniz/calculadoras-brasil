/**
 * The minimum wage and the INSS table, each with the day it came into force and the act that says
 * so. The two change every January and never on the same day: the wage by a decree of December, the
 * table by a portaria that comes out days into the month and applies from the 1st.
 *
 * A new year is one new record at the end of a list, and an old one is never edited: a payment that
 * was due in 2026 keeps the values of 2026. The pages pick the record by the date
 * (`usePayrollValues`), so a record goes in as soon as its act is published, even before the day it
 * takes effect. A forecast, or a figure from the press, does not go in.
 *
 * What was read, and where: docs/research/2026-12-26-payroll-values-2027/research.md.
 *
 * No imports here: `scripts/dated-values.ts` reads this file in plain Node.
 */

/** What dates a figure that a law, a decree or a portaria sets. */
export interface PublishedValue {
  /** First day it applies, as YYYY-MM-DD. */
  readonly from: string;
  /** The act, as the page names it to the visitor. */
  readonly act: string;
  readonly sourceUrl: string;
}

export interface MinimumWage extends PublishedValue {
  /** National minimum wage for a month, and the floor of the contribution salary. */
  readonly amount: number;
}

export interface InssBracket {
  /** Upper bound of the bracket. */
  readonly upTo: number;
  /** Applies only to the slice of the salary inside the bracket: marginal, not cumulative. */
  readonly rate: number;
}

export interface InssTable extends PublishedValue {
  /** RGPS contribution-salary ceiling: where the last bracket ends. */
  readonly ceiling: number;
  /** Progressive contribution brackets for an employed insured worker. */
  readonly brackets: readonly InssBracket[];
}

export const MINIMUM_WAGES: readonly MinimumWage[] = [
  {
    from: "2026-01-01",
    amount: 1621,
    act: "Decreto 12.797/2025",
    sourceUrl: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm",
  },
  {
    from: "2027-01-01",
    amount: 1743,
    act: "Decreto 13.219/2026",
    sourceUrl: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D13219.htm",
  },
];

/**
 * The first bracket of a table ends at the minimum wage of its own year. It is written out all the
 * same: between 1 January and the portaria the wage is already the new one and the table is not.
 *
 * Cross-check of 2026: at the ceiling the four parts add up to R$ 988,0914. The press prints that
 * sum, R$ 988,09; a payslip, which drops the fraction of each part, withholds R$ 988,07.
 */
export const INSS_TABLES: readonly InssTable[] = [
  {
    from: "2026-01-01",
    ceiling: 8475.55,
    brackets: [
      { upTo: 1621, rate: 0.075 },
      { upTo: 2902.84, rate: 0.09 },
      { upTo: 4354.27, rate: 0.12 },
      { upTo: 8475.55, rate: 0.14 },
    ],
    act: "Portaria Interministerial MPS/MF 13/2026",
    // The ministry's own notice, which links the text. The INSS keeps one page for the table, and
    // overwrites it every year.
    sourceUrl:
      "https://www.gov.br/previdencia/pt-br/assuntos/rpps/destaques/publicada-a-portaria-interministerial-mps-mf-no-13-de-9-01-2026-que-dispoe-sobre-o-reajuste-dos-beneficios-pagos-pelo-inss-e-demais-valores",
  },
];

/** What a payroll calculator works with: one wage and one table. */
export interface PayrollValues {
  readonly minimumWage: MinimumWage;
  readonly inss: InssTable;
}

function inForceOn<T extends PublishedValue>(records: readonly T[], day: string): T | null {
  return records.filter((record) => record.from <= day).at(-1) ?? null;
}

/** The values in force on `day` (YYYY-MM-DD), or null before the first ones on file. */
export function findPayrollValues(day: string): PayrollValues | null {
  const minimumWage = inForceOn(MINIMUM_WAGES, day);
  const inss = inForceOn(INSS_TABLES, day);
  return minimumWage && inss ? { minimumWage, inss } : null;
}

export function payrollValuesOn(day: string): PayrollValues {
  const values = findPayrollValues(day);
  if (!values) throw new Error(`No payroll values on file for ${day}`);
  return values;
}

/** The year a value belongs to: the wage "of 2027". */
export const yearOf = (value: PublishedValue): number => Number(value.from.slice(0, 4));
