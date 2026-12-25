import { compareIrpfRegimes } from "./irpf";

export interface SupplementaryPensionInput {
  monthlyPgblContribution: number;
  annualReturnRate: number;
  yearsToRetirement: number;
  /**
   * The visitor's annual taxable income. It sets the 12% cap on the deduction and
   * the tax the deduction is taken from. It replaced a fixed marginal rate the
   * visitor could not even see.
   */
  grossAnnualIncome: number;
}

export interface SupplementaryPensionResult {
  /** The horizon in whole months, which is what the balance below is for. */
  horizonMonths: number;
  monthlyPgblContribution: number;
  annualPgblContribution: number;
  /** The part of the contribution the complete return can deduct: at most 12% of income. */
  deductibleAnnualContribution: number;
  /** The year's tax on the better return, without and with the PGBL. */
  taxWithoutPgbl: number;
  taxWithPgbl: number;
  /** Which return is the better one once the PGBL is in. */
  regimeWithPgbl: "legal" | "simplified";
  monthlyIrpfSaving: number;
  annualIrpfSaving: number;
  /**
   * The balance at the horizon the visitor asked for. This is the answer the
   * page headlines; the three fixed marks below are comparison points and must
   * not stand in for it.
   */
  balanceAtHorizon: number;
  balanceAt10Years: number;
  balanceAt20Years: number;
  balanceAt30Years: number;
  totalEarnings: number;
}

/**
 * The balance after `months` deposits, one at the end of each month, at the monthly rate that
 * compounds to `annualRate` over a year: `C · ((1 + i)^n − 1) / i`, with `i = (1 + r)^(1/12) − 1`.
 */
function balanceAfter(months: number, monthlyContribution: number, annualRate: number): number {
  const monthlyRate = (1 + annualRate) ** (1 / 12) - 1;
  if (monthlyRate === 0) return monthlyContribution * months;
  return (monthlyContribution * ((1 + monthlyRate) ** months - 1)) / monthlyRate;
}

export function calculateSupplementaryPension(
  input: SupplementaryPensionInput,
): SupplementaryPensionResult {
  const annualContribution = input.monthlyPgblContribution * 12;
  const annualRate = input.annualReturnRate / 100;

  // IRPF saving: the year's tax on the better return without the PGBL, less the
  // same with it. Not "contribution × marginal rate", which this used to be: the
  // deduction only exists in the complete return, stops at 12% of income, and
  // first has to overtake the simplified discount the visitor would otherwise
  // take — at R$ 120.000 a R$ 12.000 PGBL saves R$ 1.709,63, not R$ 3.300.
  const saving = pgblTaxSaving(input.grossAnnualIncome, annualContribution);
  const annualIrpfSaving = saving.annualSaving;
  const monthlyIrpfSaving = annualIrpfSaving / 12;

  const balanceAtMonth = (months: number) =>
    balanceAfter(months, input.monthlyPgblContribution, annualRate);

  // the visitor's own horizon, in whole months: "2,5 anos" is 30 deposits
  const horizonMonths = Math.max(Math.round(input.yearsToRetirement * 12), 0);
  const balanceAtHorizon = balanceAtMonth(horizonMonths);
  const totalEarnings = balanceAtHorizon - input.monthlyPgblContribution * horizonMonths;

  return {
    horizonMonths,
    monthlyPgblContribution: input.monthlyPgblContribution,
    annualPgblContribution: annualContribution,
    deductibleAnnualContribution: saving.deductibleAnnualContribution,
    taxWithoutPgbl: saving.taxWithout,
    taxWithPgbl: saving.taxWith,
    regimeWithPgbl: saving.regimeWith,
    monthlyIrpfSaving,
    annualIrpfSaving,
    balanceAtHorizon,
    // fixed comparison marks, always the same years whatever the horizon is
    balanceAt10Years: balanceAtMonth(10 * 12),
    balanceAt20Years: balanceAtMonth(20 * 12),
    balanceAt30Years: balanceAtMonth(30 * 12),
    totalEarnings,
  };
}

/** What a year's PGBL contribution takes off a year's income tax, by the IRPF calculator itself. */
export function pgblTaxSaving(grossAnnualIncome: number, annualContribution: number) {
  const income = Math.max(grossAnnualIncome, 0);
  const contribution = Math.max(annualContribution, 0);
  const none = { dependants: 0, educationDeduction: 0, healthDeduction: 0 };
  const without = compareIrpfRegimes({
    ...none,
    grossAnnualIncome: income,
    supplementaryPensionDeduction: 0,
  });
  const withPgbl = compareIrpfRegimes({
    ...none,
    grossAnnualIncome: income,
    supplementaryPensionDeduction: contribution,
  });
  const taxWithout = without[without.better].taxDue;
  const taxWith = withPgbl[withPgbl.better].taxDue;

  return {
    deductibleAnnualContribution: withPgbl.legal.supplementaryPensionDeduction,
    taxWithout,
    taxWith,
    regimeWith: withPgbl.better,
    annualSaving: Math.max(taxWithout - taxWith, 0),
  };
}

/** One line of the page's PGBL table. */
export interface PgblSavingRow {
  grossAnnualIncome: number;
  /** 12% of income: the most the deduction can take. */
  annualContribution: number;
  taxWithout: number;
  taxWith: number;
  saving: number;
  /** Saving as a share of the contribution: what each real put in returns this year. */
  savingShare: number;
}

/** The page's table: a PGBL at the full 12% cap, at each income. */
export function buildPgblSavingTable(incomes: readonly number[]): PgblSavingRow[] {
  return incomes.map((grossAnnualIncome) => {
    const annualContribution = grossAnnualIncome * 0.12;
    const saving = pgblTaxSaving(grossAnnualIncome, annualContribution);

    return {
      grossAnnualIncome,
      annualContribution,
      taxWithout: saving.taxWithout,
      taxWith: saving.taxWith,
      saving: saving.annualSaving,
      savingShare: annualContribution > 0 ? saving.annualSaving / annualContribution : 0,
    };
  });
}
