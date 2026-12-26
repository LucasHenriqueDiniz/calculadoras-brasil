import { describe, expect, it } from "vitest";
import { EXTRA_PAY_DEFAULTS } from "../../src/data/calculator-defaults";
import { HOURLY_DIVISORS, type ExtraPayInput } from "../../src/lib/calculators/extra-pay";
import { type NetSalaryInput } from "../../src/lib/calculators/salarioLiquido";
import { buildOvertimeTable, calculateExtraPay, calculateNetSalary } from "../values-2026";

/*
 * Every expected figure below was worked out by hand, on paper rules and the 2026 tables, before
 * the module existed: the sums are in the comments. The rules are quoted in
 * docs/research/2026-12-24-overtime-night-hazard-pay/research.md.
 *
 * ⚠️ The cases marked "2026" move in January with the minimum wage or the INSS table.
 */

const NOTHING_ELSE: Omit<NetSalaryInput, "monthlyGrossSalary"> = {
  dependants: 0,
  monthlyPrivatePension: 0,
  monthlyMealAllowance: 0,
  monthlyTransportCost: 0,
  hasUnionDue: false,
};

function extra(input: Partial<ExtraPayInput>): ExtraPayInput {
  return { ...EXTRA_PAY_DEFAULTS, ...input };
}

function net(
  monthlyGrossSalary: number,
  extraPay?: Partial<ExtraPayInput>,
  rest: Partial<NetSalaryInput> = {},
) {
  return calculateNetSalary({
    ...NOTHING_ELSE,
    monthlyGrossSalary,
    ...rest,
    extraPay: extraPay && extra(extraPay),
  });
}

describe("calculateExtraPay — the hour", () => {
  it("divides the salary by 210 in the 42-hour week and by 200 in the 40-hour one", () => {
    // Decreto 13.173/2026, art. 5º. R$ 3.150 is a round R$ 15 an hour at 210.
    expect(calculateExtraPay(3150, extra({ schedule: "42h" })).baseHour).toBe(15);
    expect(calculateExtraPay(3000, extra({ schedule: "40h" })).baseHour).toBe(15);
  });

  it("keeps every divisor at five times the weekly hours", () => {
    expect(HOURLY_DIVISORS["42h"]).toBe(42 * 5);
    expect(HOURLY_DIVISORS["40h"]).toBe(40 * 5);
    expect(HOURLY_DIVISORS["36h"]).toBe(36 * 5);
    expect(HOURLY_DIVISORS["30h"]).toBe(30 * 5);
    expect(HOURLY_DIVISORS["12x36"]).toBe(42 * 5);
    expect(HOURLY_DIVISORS["44h"]).toBe(44 * 5);
    expect(HOURLY_DIVISORS["12x36-44h"]).toBe(44 * 5);
  });
});

describe("calculateExtraPay — overtime", () => {
  it("pays half as much again, and a sixth of that as weekly rest", () => {
    // R$ 15,00 × 1,5 × 20 h = R$ 450,00; ÷ 6 = R$ 75,00 (Portaria MTE 2.041/2026, art. 11, § 7º).
    const result = calculateExtraPay(3150, extra({ overtimeHours: 20 }));
    expect(result.overtimePay).toBe(450);
    expect(result.weeklyRestPay).toBe(75);
    expect(result.total).toBe(525);
  });

  it("pays double for a Sunday or holiday", () => {
    // R$ 15,00 × 2 × 8 h = R$ 240,00; ÷ 6 = R$ 40,00.
    const result = calculateExtraPay(3150, extra({ doubleHours: 8 }));
    expect(result.doublePay).toBe(240);
    expect(result.weeklyRestPay).toBe(40);
  });

  it("leaves the weekly rest out of overtime that is not habitual", () => {
    const result = calculateExtraPay(3150, extra({ overtimeHours: 20, isHabitual: false }));
    expect(result.weeklyRestPay).toBe(0);
    expect(result.total).toBe(450);
  });
});

describe("calculateExtraPay — night work", () => {
  it("counts seven hours by the clock as eight", () => {
    // 7 × 60 ÷ 52,5 = 8. R$ 15,00 × 20% × 8 = R$ 24,00; ÷ 6 = R$ 4,00.
    const result = calculateExtraPay(3150, extra({ nightHours: 7 }));
    expect(result.countedNightHours).toBeCloseTo(8, 10);
    expect(result.nightPay).toBe(24);
    expect(result.weeklyRestPay).toBe(4);
  });

  it("takes the premium of a collective agreement", () => {
    // R$ 15,00 × 40% × 8 = R$ 48,00.
    expect(calculateExtraPay(3150, extra({ nightHours: 7, nightPremium: 40 })).nightPay).toBe(48);
  });
});

describe("calculateExtraPay — hazard pay (2026)", () => {
  it.each([
    // R$ 1.621,00 × 10%, 20% and 40%, whatever the salary (CLT, art. 192).
    ["minimum", 162.1],
    ["medium", 324.2],
    ["maximum", 648.4],
  ] as const)("pays the %s grade on the minimum wage", (hazardGrade, expected) => {
    expect(calculateExtraPay(2000, extra({ hazardGrade })).hazardPay).toBe(expected);
    expect(calculateExtraPay(9000, extra({ hazardGrade })).hazardPay).toBe(expected);
  });

  it("raises the hour that overtime is paid on, and earns no weekly rest itself", () => {
    // (R$ 2.825,80 + R$ 324,20) ÷ 210 = R$ 15,00 (TST, OJ 47 of the SDI-1).
    const result = calculateExtraPay(2825.8, extra({ hazardGrade: "medium", overtimeHours: 20 }));
    expect(result.baseHour).toBeCloseTo(15, 10);
    expect(result.overtimePay).toBe(450);
    // A sixth of the R$ 450,00 alone: hazard pay already covers the rest (OJ 103).
    expect(result.weeklyRestPay).toBe(75);
    expect(result.total).toBe(849.2);
  });
});

describe("calculateExtraPay — 12x36", () => {
  it("counts eight night hours per night shift, and no weekly rest", () => {
    // 15 shifts × 8 h × R$ 15,00 × 20% = R$ 360,00 (CLT, art. 59-A, parágrafo único).
    const result = calculateExtraPay(3150, extra({ schedule: "12x36", isNightShift: true }));
    expect(result.countedNightHours).toBeCloseTo(120, 10);
    expect(result.nightPay).toBe(360);
    expect(result.weeklyRestPay).toBe(0);
    expect(result.total).toBe(360);
  });

  it("adds the weekly rest of overtime done outside the schedule, and not of the night", () => {
    // 20 h × R$ 22,50 = R$ 450,00; ÷ 6 = R$ 75,00. The R$ 360,00 of the night earns none.
    const result = calculateExtraPay(
      3150,
      extra({ schedule: "12x36", isNightShift: true, overtimeHours: 20 }),
    );
    expect(result.nightPay).toBe(360);
    expect(result.weeklyRestPay).toBe(75);
    expect(result.total).toBe(885);
  });

  it("pays no premium for day shifts", () => {
    expect(calculateExtraPay(3150, extra({ schedule: "12x36" })).total).toBe(0);
  });

  it("reads the night hours field only outside 12x36, and the shifts only inside it", () => {
    expect(calculateExtraPay(3150, extra({ schedule: "12x36", nightHours: 50 })).nightPay).toBe(0);
    expect(calculateExtraPay(3150, extra({ shifts: 15, isNightShift: true })).nightPay).toBe(0);
  });

  it.each([
    // The limit of a 31-day month is 42 × 31 ÷ 7 = 186 h. 15 shifts are 180 h, 16 are 192, 17 are 204.
    [14, 0],
    [15, 0],
    [16, 6],
    [17, 18],
  ])("reports what %i shifts put above the 42-hour average, without paying it", (shifts, over) => {
    const result = calculateExtraPay(3150, extra({ schedule: "12x36", shifts }));
    expect(result.shiftHoursOverLimit).toBeCloseTo(over, 10);
    expect(result.total).toBe(0);
  });

  it("does not report it in any other schedule", () => {
    expect(calculateExtraPay(3150, extra({ shifts: 20 })).shiftHoursOverLimit).toBe(0);
  });
});

describe("calculateExtraPay — degenerate input", () => {
  it("floors every negative at zero", () => {
    const result = calculateExtraPay(
      -3000,
      extra({ overtimeHours: -5, doubleHours: -5, nightHours: -5, nightPremium: -20 }),
    );
    expect(result.total).toBe(0);
  });
});

describe("calculateNetSalary — with extra pay (2026)", () => {
  it("takes INSS from the overtime of a R$ 3.000 salary", () => {
    /*
     * Hour 3.000 ÷ 210 = 14,285714; 10 h at 50% = 214,29; rest 35,71; total 250,00.
     * INSS on 3.250: 121,57 + 115,36 + 347,16 × 12% (41,6592, cut to 41,65) = 278,58.
     * IR: base 3.250 − 607,20 = 2.642,80 → 16,05, all of it taken by the reduction.
     * Net 2.971,42. Without overtime, INSS is 248,58 and the net 2.751,42.
     */
    const result = net(3000, { overtimeHours: 10 });
    expect(result.extraPay?.overtimePay).toBe(214.29);
    expect(result.extraPay?.weeklyRestPay).toBe(35.71);
    expect(result.monthlyGrossPay).toBe(3250);
    expect(result.inssWithheld).toBeCloseTo(278.58, 4);
    expect(result.estimatedIrpfWithheld).toBe(0);
    expect(result.monthlyNetSalary).toBeCloseTo(2971.42, 4);
    expect(result.extraPayNet).toBeCloseTo(220, 4);
  });

  it("gives a night nurse on 12x36 with medium hazard pay their net", () => {
    /*
     * Hazard 324,20. Hour (2.500 + 324,20) ÷ 210 = 13,448571. Night 15 × 8 h × 20% = 322,77.
     * Gross 3.146,97. INSS: 121,57 + 115,36 + 244,13 × 12% (29,2956, cut to 29,29) = 266,22.
     * IR: base 2.539,77 → 8,32, all of it taken by the reduction. Net 2.880,75.
     * The R$ 2.500 alone: INSS 200,68, net 2.299,32. Difference 581,43.
     */
    const result = net(2500, {
      schedule: "12x36",
      shifts: 15,
      isNightShift: true,
      hazardGrade: "medium",
    });
    expect(result.extraPay?.hazardPay).toBe(324.2);
    expect(result.extraPay?.nightPay).toBe(322.77);
    expect(result.monthlyGrossPay).toBeCloseTo(3146.97, 2);
    expect(result.inssWithheld).toBeCloseTo(266.22, 4);
    expect(result.monthlyNetSalary).toBeCloseTo(2880.75, 4);
    expect(result.extraPayNet).toBeCloseTo(581.43, 4);
  });

  it("brings income tax to a salary that was exempt without the overtime", () => {
    /*
     * R$ 4.900 ÷ 210 × 1,5 × 10 h = 350,00; rest 58,33; gross 5.308,33.
     * INSS: 121,57 + 115,36 + 174,17 + 954,06 × 14% (133,5684, cut to 133,56) = 544,66.
     * IR: base 5.308,33 − 607,20 = 4.701,13 × 27,5% − 908,73 = 384,08.
     * Reduction: 978,62 − 0,133145 × 5.308,33 = 271,84. Withheld 112,24. Net 4.651,43.
     * Without overtime the same salary pays no income tax: net 4.412,50.
     */
    const result = net(4900, { overtimeHours: 10 });
    expect(net(4900).estimatedIrpfWithheld).toBe(0);
    expect(result.taxFromTable).toBeCloseTo(384.08, 2);
    expect(result.reductionLei15270).toBeCloseTo(271.84, 2);
    expect(result.estimatedIrpfWithheld).toBeCloseTo(112.24, 2);
    expect(result.monthlyNetSalary).toBeCloseTo(4651.43, 4);
    expect(result.extraPayNet).toBeCloseTo(238.93, 4);
  });

  it("adds everything at once, above the INSS ceiling", () => {
    /*
     * 40-hour week. Hazard 648,40. Hour (6.000 + 648,40) ÷ 200 = 33,242.
     * 20 h at 50% = 997,26. 8 h double = 531,87. 40 h of night at 30%:
     * 40 × 60 ÷ 52,5 = 45,714286 h × 9,9726 = 455,89. Rest: 1.985,022286 ÷ 6 = 330,84.
     * Total 2.964,26; gross 8.964,26. INSS stops at the ceiling: 988,07.
     * IR: base 7.976,19 × 27,5% − 908,73 = 1.284,72, past the reduction. Net 6.691,47.
     */
    const result = net(6000, {
      schedule: "40h",
      hazardGrade: "maximum",
      overtimeHours: 20,
      doubleHours: 8,
      nightHours: 40,
      nightPremium: 30,
    });
    expect(result.extraPay).toMatchObject({
      hazardPay: 648.4,
      overtimePay: 997.26,
      doublePay: 531.87,
      nightPay: 455.89,
      weeklyRestPay: 330.84,
      total: 2964.26,
    });
    expect(result.inssWithheld).toBeCloseTo(988.07, 4);
    expect(result.estimatedIrpfWithheld).toBeCloseTo(1284.72, 2);
    expect(result.monthlyNetSalary).toBeCloseTo(6691.47, 4);
  });

  it("does not hide part of the extra pay behind a pension the salary could not cover", () => {
    // The nurse above with R$ 2.400 of PGBL: 581,43 again, though the salary alone falls short.
    const result = net(
      2500,
      { schedule: "12x36", isNightShift: true, hazardGrade: "medium" },
      { monthlyPrivatePension: 2400 },
    );
    expect(result.monthlyNetSalary).toBeCloseTo(480.75, 4);
    expect(result.extraPayNet).toBeCloseTo(581.43, 4);
  });

  it("keeps the vale-transporte and the union due on the contract salary", () => {
    // 6% of R$ 3.000 = R$ 180,00 (Decreto 10.854/2021, art. 114, I); a day is R$ 100,00.
    const result = net(
      3000,
      { overtimeHours: 40 },
      { monthlyTransportCost: 500, hasUnionDue: true },
    );
    expect(result.transportAllowanceDeduction).toBe(180);
    expect(result.unionDueInMarch).toBe(100);
  });
});

describe("calculateNetSalary — a month with nothing extra", () => {
  const SALARIES = [0, 1621, 2500, 4999.99, 5000, 5000.01, 6000, 7350, 8475.55, 12_345.67, 20_000];

  it.each(SALARIES)("answers the same at R$ %s with the section open and empty", (salary) => {
    const { extraPay, ...closed } = net(salary);
    const { extraPay: opened, ...open } = net(salary, {});
    expect(extraPay).toBeNull();
    expect(opened?.total).toBe(0);
    expect(open).toEqual(closed);
  });

  it("reports the salary as the whole pay", () => {
    expect(net(5000).monthlyGrossPay).toBe(5000);
    expect(net(5000).extraPayNet).toBe(0);
  });
});

describe("buildOvertimeTable", () => {
  it("compares the hour under both weeks and says what is left of ten hours", () => {
    // R$ 3.000: ÷ 220 = 13,636364, ÷ 210 = 14,285714. The ten hours are the first net case above.
    const [row] = buildOvertimeTable([3000], 10);
    expect(row.hourBefore).toBeCloseTo(13.6364, 4);
    expect(row.hour).toBeCloseTo(14.2857, 4);
    expect(row.overtimeHour).toBeCloseTo(21.4286, 4);
    expect(row.doubleHour).toBeCloseTo(28.5714, 4);
    expect(row.overtimeGross).toBe(250);
    expect(row.overtimeNet).toBeCloseTo(220, 4);
  });
});
