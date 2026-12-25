import { describe, expect, it } from "vitest";
import {
  buildPgblSavingTable,
  calculateSupplementaryPension,
  type SupplementaryPensionInput,
  type SupplementaryPensionResult,
} from "../../src/lib/calculators/previdenciaComplementar";

const BASELINE: SupplementaryPensionInput = {
  monthlyPgblContribution: 1_000,
  annualReturnRate: 8,
  yearsToRetirement: 10,
  grossAnnualIncome: 120_000,
};

function project(overrides: Partial<SupplementaryPensionInput> = {}): SupplementaryPensionResult {
  return calculateSupplementaryPension({ ...BASELINE, ...overrides });
}

/**
 * The balance built up one month at a time: last month's balance earns a month's interest, then
 * the deposit goes in. Written as a statement would read, not with the module's closed form, so
 * that the two can disagree.
 */
function monthByMonth(monthlyDeposit: number, annualRatePercent: number, months: number): number {
  const monthlyRate = (1 + annualRatePercent / 100) ** (1 / 12) - 1;
  let balance = 0;
  for (let month = 1; month <= months; month += 1) {
    balance += balance * monthlyRate + monthlyDeposit;
  }
  return balance;
}

describe("calculateSupplementaryPension — the compounding base case", () => {
  it("has nothing saved and nothing earned when there are no years left", () => {
    const result = project({ yearsToRetirement: 0 });

    expect(result.balanceAtHorizon).toBe(0);
    expect(result.totalEarnings).toBe(0);
  });

  /**
   * By hand: R$ 500 at the end of each month at 8% a year. The monthly rate is 1,08^(1/12) − 1 =
   * 0,643403%, and 500 × 0,08 / 0,00643403 = R$ 6.216,94. One deposit of R$ 6.000 at year end, which
   * is what this used to compute, earns nothing in the first year.
   */
  it("lets each month's deposit earn for the rest of the year", () => {
    const result = project({ monthlyPgblContribution: 500, yearsToRetirement: 1 });

    expect(result.balanceAtHorizon).toBeCloseTo(6216.94, 2);
    expect(result.totalEarnings).toBeCloseTo(216.94, 2);
  });

  it.each([
    [10, 90_062.14],
    [30, 704_275.29],
  ])("reaches issue #75's figure for R$ 500 a month over %i years", (years, expected) => {
    const result = project({ monthlyPgblContribution: 500, yearsToRetirement: years });

    expect(result.balanceAtHorizon).toBeCloseTo(expected, 2);
  });

  it("counts the months of a broken horizon instead of stopping at the last whole year", () => {
    const result = project({ monthlyPgblContribution: 500, yearsToRetirement: 2.5 });

    expect(result.balanceAtHorizon).toBeCloseTo(monthByMonth(500, 8, 30), 6);
    expect(result.balanceAtHorizon).toBeGreaterThan(15_000);
    expect(result.horizonMonths).toBe(30);
  });

  it("returns exactly the contributions when nothing is earned on them", () => {
    const result = project({ annualReturnRate: 0, yearsToRetirement: 25 });

    expect(result.totalEarnings).toBe(0);
    expect(result.balanceAtHorizon).toBe(300_000);
  });
});

describe("calculateSupplementaryPension — the balance at the visitor's horizon", () => {
  /**
   * The field the page headlines. It is the balance after exactly the number of
   * years the visitor asked for — never the nearest of the 10/20/30 marks,
   * which is what the route used to print under the label "em {yearsToRetirement} anos".
   */
  it.each([5, 15, 35])(
    "reports the balance at %i years, not the nearest fixed mark",
    (yearsToRetirement) => {
      const result = project({ yearsToRetirement });

      expect(result.balanceAtHorizon).toBeCloseTo(
        monthByMonth(1_000, 8, yearsToRetirement * 12),
        2,
      );
      expect(result.balanceAtHorizon).not.toBeCloseTo(result.balanceAt10Years, 2);
      expect(result.balanceAtHorizon).not.toBeCloseTo(result.balanceAt20Years, 2);
      expect(result.balanceAtHorizon).not.toBeCloseTo(result.balanceAt30Years, 2);
    },
  );

  it.each([1, 10, 20, 30])(
    "coincides with the mark when the horizon lands on one: %i years",
    (yearsToRetirement) => {
      const result = project({ yearsToRetirement });

      expect(result.balanceAtHorizon).toBeCloseTo(
        monthByMonth(1_000, 8, yearsToRetirement * 12),
        2,
      );
    },
  );

  it.each([
    [8, 10],
    [8, 35],
    [4.5, 15],
    [12, 20],
    [0.5, 30],
  ])(
    "matches a balance built month by month at %d%% over %i years",
    (annualReturnRate, yearsToRetirement) => {
      const result = project({ annualReturnRate, yearsToRetirement });

      expect(result.balanceAtHorizon).toBeCloseTo(
        monthByMonth(1_000, annualReturnRate, yearsToRetirement * 12),
        2,
      );
    },
  );

  it.each([1, 5, 12, 25, 40])(
    "keeps totalEarnings as the horizon balance less the contributions: %i years",
    (yearsToRetirement) => {
      const result = project({ yearsToRetirement });

      expect(result.totalEarnings).toBeCloseTo(
        result.balanceAtHorizon - result.annualPgblContribution * yearsToRetirement,
        6,
      );
    },
  );

  it("scales in proportion to the contribution", () => {
    const single = project({ monthlyPgblContribution: 1_000, yearsToRetirement: 20 });
    const triple = project({ monthlyPgblContribution: 3_000, yearsToRetirement: 20 });

    expect(triple.balanceAtHorizon).toBeCloseTo(single.balanceAtHorizon * 3, 6);
    expect(triple.totalEarnings).toBeCloseTo(single.totalEarnings * 3, 6);
  });

  it("grows with the return rate and with the horizon", () => {
    let previousByRate = -Infinity;
    for (let annualReturnRate = 0; annualReturnRate <= 20; annualReturnRate += 0.5) {
      const balance = project({ annualReturnRate }).balanceAtHorizon;
      expect(balance).toBeGreaterThanOrEqual(previousByRate);
      previousByRate = balance;
    }

    let previousByYears = -Infinity;
    for (let yearsToRetirement = 1; yearsToRetirement <= 40; yearsToRetirement += 1) {
      const balance = project({ yearsToRetirement }).balanceAtHorizon;
      expect(balance).toBeGreaterThan(previousByYears);
      previousByYears = balance;
    }
  });

  it("never reports a gain where the money only sat still", () => {
    for (let annualReturnRate = 0; annualReturnRate <= 20; annualReturnRate += 0.5) {
      const result = project({ annualReturnRate, yearsToRetirement: 30 });

      expect(result.totalEarnings).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(result.totalEarnings)).toBe(true);
    }
  });

  /**
   * `balanceAt10Years`, `balanceAt20Years` and `balanceAt30Years` are
   * fixed reference points — the balance at that many years, whatever horizon
   * the visitor chose — and the breakdown table prints all three side by side.
   * They are comparison marks, not the answer, which is why the headline reads
   * `balanceAtHorizon` instead.
   */
  it.each([1, 5, 15, 35])(
    "reports 10, 20 and 30 years as fixed marks, independent of a %i-year horizon",
    (yearsToRetirement) => {
      const result = project({ yearsToRetirement });

      expect(result.balanceAt10Years).toBeCloseTo(monthByMonth(1_000, 8, 120), 2);
      expect(result.balanceAt20Years).toBeCloseTo(monthByMonth(1_000, 8, 240), 2);
      expect(result.balanceAt30Years).toBeCloseTo(monthByMonth(1_000, 8, 360), 2);
    },
  );
});

describe("calculateSupplementaryPension — the IRPF deduction, from the visitor's income", () => {
  /** Up to R$ 60.000 the 2026 reduction already zeroes the tax: there is nothing to defer. */
  it("saves nothing where the tax is already zero", () => {
    const result = project({ grossAnnualIncome: 60_000 });

    expect(result.taxWithoutPgbl).toBe(0);
    expect(result.annualIrpfSaving).toBe(0);
  });

  /**
   * By hand, R$ 120.000 with R$ 12.000 of PGBL: without it, the simplified return
   * wins (R$ 17.640 against R$ 11.856,84 of INSS) and owes 102.360 × 27,5% −
   * 10.904,66 = 17.244,34. With it, the complete return deducts 11.856,84 +
   * 12.000 and owes 96.143,16 × 27,5% − 10.904,66 = 15.534,71. The saving is
   * R$ 1.709,63 — the PGBL only pays where it takes the deductions past the
   * simplified discount, so it is NOT 12.000 × 27,5% = R$ 3.300.
   */
  it("saves the difference between the better returns, not contribution × rate", () => {
    const result = project({ grossAnnualIncome: 120_000, monthlyPgblContribution: 1_000 });

    expect(result.taxWithoutPgbl).toBeCloseTo(17244.34, 2);
    expect(result.taxWithPgbl).toBeCloseTo(15534.71, 2);
    expect(result.regimeWithPgbl).toBe("legal");
    expect(result.annualIrpfSaving).toBeCloseTo(1709.63, 2);
    expect(result.monthlyIrpfSaving).toBeCloseTo(result.annualIrpfSaving / 12, 10);
  });

  it("deducts at most 12% of income", () => {
    const result = project({ grossAnnualIncome: 100_000, monthlyPgblContribution: 2_000 });

    expect(result.deductibleAnnualContribution).toBeCloseTo(12_000, 6);
  });

  it.each([30_000, 90_000, 150_000, 400_000])(
    "never saves more than 27,5%% of the deductible part at %i",
    (grossAnnualIncome) => {
      const result = project({ grossAnnualIncome, monthlyPgblContribution: 3_000 });

      expect(result.annualIrpfSaving).toBeGreaterThanOrEqual(0);
      expect(result.annualIrpfSaving).toBeLessThanOrEqual(
        result.deductibleAnnualContribution * 0.275 + 1e-6,
      );
    },
  );

  it("leaves the projected balance untouched — the deduction is a separate pot", () => {
    const low = project({ grossAnnualIncome: 40_000 });
    const high = project({ grossAnnualIncome: 300_000 });

    expect(high.balanceAtHorizon).toBe(low.balanceAtHorizon);
  });
});

describe("buildPgblSavingTable — a PGBL at the full 12%", () => {
  it("is the form's own saving on every row", () => {
    for (const row of buildPgblSavingTable([90_000, 120_000, 240_000])) {
      const form = project({
        grossAnnualIncome: row.grossAnnualIncome,
        monthlyPgblContribution: row.annualContribution / 12,
      });
      expect(row.saving).toBeCloseTo(form.annualIrpfSaving, 6);
    }
  });

  /** Far above the simplified cap, the whole 12% sits in the top bracket: 27,5% of it. */
  it("returns 27,5% of the contribution at a high income", () => {
    const [row] = buildPgblSavingTable([400_000]);

    expect(row.savingShare).toBeGreaterThan(0.2);
    expect(row.savingShare).toBeLessThanOrEqual(0.275 + 1e-9);
  });
});

describe("calculateSupplementaryPension — degenerate input", () => {
  it("echoes the contribution back, monthly and annualised", () => {
    const result = project({ monthlyPgblContribution: 750 });

    expect(result.monthlyPgblContribution).toBe(750);
    expect(result.annualPgblContribution).toBe(9_000);
  });

  it("saves nothing and earns nothing on a zero contribution", () => {
    const result = project({ monthlyPgblContribution: 0 });

    expect(result.totalEarnings).toBe(0);
    expect(result.monthlyIrpfSaving).toBe(0);
    expect(result.balanceAtHorizon).toBe(0);
  });

  it("has nothing saved and nothing earned on a negative horizon", () => {
    const result = project({ yearsToRetirement: -5 });

    expect(result.balanceAtHorizon).toBe(0);
    expect(result.totalEarnings).toBe(0);
  });

  it("reports a loss, not a gain, when the rate is negative", () => {
    const result = project({ annualReturnRate: -20, yearsToRetirement: 10 });

    expect(result.totalEarnings).toBeLessThan(0);
    expect(result.balanceAtHorizon).toBeCloseTo(monthByMonth(1_000, -20, 120), 2);
  });
});
