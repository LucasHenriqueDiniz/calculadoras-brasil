import { createElement, type ReactElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PayrollNotice } from "../src/components/calculator/PayrollNotice";
import { Footer } from "../src/components/layout/Footer";
import { currentDay, dayInBrasilia } from "../src/lib/brasilia-day";
import { calculateCltVsPj } from "../src/lib/calculators/cltVsPj";
import { calculateInssAutonomo } from "../src/lib/calculators/inssAutonomo";
import {
  INSS_TABLES,
  MINIMUM_WAGES,
  findPayrollValues,
  payrollValuesOn,
  yearOf,
} from "../src/lib/calculators/payroll-values";
import { scheduleIn, usualScheduleIn } from "../src/lib/calculators/extra-pay";
import { calculateNetSalary } from "../src/lib/calculators/salarioLiquido";
import { EXTRA_PAY_DEFAULTS, SALARY_DEFAULTS } from "../src/data/calculator-defaults";
import { payrollNote, payrollPeriod, payrollView } from "../src/lib/payroll-view";
import { usePayrollYear } from "../src/lib/usePayrollYear";
import { VALUES_2026, VALUES_JANUARY_2027 } from "./values-2026";

// The footer's links need a router around them, and the year does not.
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children?: ReactNode }) => createElement("a", null, children),
}));

afterEach(() => {
  vi.useRealTimers();
});

function setClock(date: string) {
  vi.useFakeTimers({ now: new Date(date), toFake: ["Date"] });
}

function renderOn(date: string, element: ReactElement): string {
  setClock(date);
  return renderToString(element);
}

describe("the records on file", () => {
  it.each([MINIMUM_WAGES, INSS_TABLES])("go from the oldest to the newest", (...records) => {
    const days = records.map((record) => record.from);
    expect(days).toEqual([...new Set(days)].sort());
    for (const { from, sourceUrl } of records) {
      expect(from).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new URL(sourceUrl).hostname).toMatch(/\.gov\.br$/);
    }
  });

  // What a wrong digit in a new table would break.
  it.each(INSS_TABLES)(
    "the table from $from starts at its wage and ends at its ceiling",
    (table) => {
      const wage = MINIMUM_WAGES.find((candidate) => yearOf(candidate) === yearOf(table));
      const limits = table.brackets.map((bracket) => bracket.upTo);
      expect(limits[0]).toBe(wage?.amount);
      expect(limits.at(-1)).toBe(table.ceiling);
      expect(limits).toEqual([...limits].sort((a, b) => a - b));
      expect(table.brackets.map((bracket) => bracket.rate)).toEqual([0.075, 0.09, 0.12, 0.14]);
    },
  );
});

describe("dayInBrasilia", () => {
  it("turns at midnight in Brasília, which is 03:00 UTC", () => {
    expect(dayInBrasilia(new Date("2027-01-01T02:59:59Z"))).toBe("2026-12-31");
    expect(dayInBrasilia(new Date("2027-01-01T03:00:00Z"))).toBe("2027-01-01");
  });

  it("does not follow the timezone the date was written in", () => {
    // Already 1 January in Lisbon and still 31 December in Brasília.
    expect(dayInBrasilia(new Date("2027-01-01T01:00:00+00:00"))).toBe("2026-12-31");
    // Still 31 December in Rio Branco and already 1 January in Brasília.
    expect(dayInBrasilia(new Date("2026-12-31T23:00:00-05:00"))).toBe("2027-01-01");
  });

  it("is never before the build, for a visitor whose clock is behind", () => {
    setClock("2019-03-01T12:00:00-03:00");
    expect(currentDay()).toBe(__BUILD_DAY__);
    setClock("2027-01-15T12:00:00-03:00");
    expect(currentDay()).toBe("2027-01-15");
  });
});

describe("the values of a day", () => {
  it("keeps 2026 up to 31 December", () => {
    const { minimumWage, inss } = payrollValuesOn("2026-12-31");
    expect(minimumWage.amount).toBe(1621);
    expect(inss.ceiling).toBe(8475.55);
  });

  it("has the wage of Decreto 13.219/2026 from 1 January", () => {
    expect(payrollValuesOn("2027-01-01").minimumWage.amount).toBe(1743);
    expect(payrollValuesOn("2027-01-15").minimumWage.amount).toBe(1743);
  });

  it("has none before the first year on file", () => {
    expect(findPayrollValues("2025-12-31")).toBeNull();
    expect(() => payrollValuesOn("2025-12-31")).toThrow("2025-12-31");
  });
});

/** These three hold until the INSS table of 2027 is on file; the ones after them hold anyway. */
const hasTableOf2027 = INSS_TABLES.some((table) => yearOf(table) === 2027);

describe("the view of a page", () => {
  it("on 31 December says nothing and offers no other year", () => {
    const view = payrollView("2026-12-31", false);
    expect(view.pending).toEqual({ minimumWage: false, inss: false });
    expect(view.lastYear).toBeNull();
    expect(payrollNote(view)).toBeNull();
    expect(payrollPeriod(view.values)).toBe("em 2026");
  });

  it.skipIf(hasTableOf2027).each(["2027-01-01", "2027-01-15"])(
    "on %s has the new wage and says that the INSS table is the old one",
    (day) => {
      const view = payrollView(day, false);
      expect(view.values).toEqual(VALUES_JANUARY_2027);
      expect(view.pending).toEqual({ minimumWage: false, inss: true });
      expect(payrollNote(view)).toBe("Com o INSS de 2026: a tabela de 2027 ainda não entrou.");
      expect(payrollPeriod(view.values)).toBe("com o INSS de 2026");
    },
  );

  it.each(["2027-01-01", "2027-01-15", "2027-12-31"])(
    "on %s gives a payment of 2026 the values of 2026",
    (day) => {
      const view = payrollView(day, true);
      expect(view.values).toEqual(VALUES_2026);
      expect(view.isLastYearChosen).toBe(true);
      expect(view.pending).toEqual({ minimumWage: false, inss: false });
      expect(payrollNote(view)).toBe("Com os valores de 2026.");
    },
  );

  it("says so when even the wage was left behind", () => {
    const newest = Math.max(...MINIMUM_WAGES.map(yearOf));
    const view = payrollView(`${newest + 1}-01-01`, true);
    expect(view.pending).toEqual({ minimumWage: true, inss: true });
    // Last year had the same values, so there is nothing to choose.
    expect(view.lastYear).toBeNull();
    expect(payrollNote(view)).toBe(
      `Com valores anteriores: os de ${newest + 1} ainda não entraram.`,
    );
  });

  it("ignores the choice of a year that is not on file", () => {
    expect(payrollView("2026-12-31", true).isLastYearChosen).toBe(false);
  });
});

// By hand: R$ 1.743 from Decreto 13.219/2026, and the INSS table of 2026.
describe("1 January 2027, before the INSS table", () => {
  it("withholds the old brackets from the new minimum wage", () => {
    // 1.621,00 × 7,5% = 121,57 (cut) and 122,00 × 9% = 10,98.
    const result = calculateNetSalary(
      { ...SALARY_DEFAULTS, monthlyGrossSalary: 1743 },
      VALUES_JANUARY_2027,
    );
    expect(result.inssWithheld).toBe(132.55);
    expect(result.estimatedIrpfWithheld).toBe(0);
    expect(result.monthlyNetSalary).toBeCloseTo(1610.45, 2);
  });

  it("pays hazard pay on the new wage", () => {
    const hazardPay = (values: typeof VALUES_2026) =>
      calculateNetSalary(
        { ...SALARY_DEFAULTS, extraPay: { ...EXTRA_PAY_DEFAULTS, hazardGrade: "medium" } },
        values,
      ).extraPay?.hazardPay;
    expect(hazardPay(VALUES_2026)).toBe(324.2);
    expect(hazardPay(VALUES_JANUARY_2027)).toBe(348.6);
  });

  it.each(["42h", "12x36"] as const)(
    "divides a late salary of 2026 by 220 in %s, and never one of 2027",
    (schedule) => {
      const extraPay = (year: number, values: typeof VALUES_2026) =>
        calculateNetSalary(
          {
            ...SALARY_DEFAULTS,
            monthlyGrossSalary: 3000,
            extraPay: {
              ...EXTRA_PAY_DEFAULTS,
              schedule: scheduleIn(year, usualScheduleIn(2026, schedule)),
              overtimeHours: 10,
              shifts: 16,
            },
          },
          values,
        ).extraPay;
      // 3.000 ÷ 220 × 1,5 × 10, and 3.000 ÷ 210 × 1,5 × 10.
      expect(extraPay(2026, VALUES_2026)?.overtimePay).toBe(204.55);
      expect(extraPay(2027, VALUES_JANUARY_2027)?.overtimePay).toBe(214.29);
      // 16 shifts are 192 hours: under 44 × 31 ÷ 7 = 194,86, and over 42 × 31 ÷ 7 = 186.
      expect(extraPay(2026, VALUES_2026)?.shiftHoursOverLimit).toBe(0);
      expect(extraPay(2027, VALUES_JANUARY_2027)?.shiftHoursOverLimit).toBeCloseTo(
        schedule === "12x36" ? 6 : 0,
        6,
      );
    },
  );

  it("gives a schedule of the old week today's name, and leaves the others alone", () => {
    expect(usualScheduleIn(2027, "44h")).toBe("42h");
    expect(usualScheduleIn(2027, "12x36-44h")).toBe("12x36");
    expect(usualScheduleIn(2026, "36h")).toBe("36h");
    expect(scheduleIn(2026, "42h")).toBe("42h");
  });

  it("raises the floor of the self-employed and keeps the ceiling", () => {
    const pay = (grossMonthlyIncome: number) =>
      calculateInssAutonomo(
        {
          grossMonthlyIncome,
          contributedMonths: 0,
          contributorSex: "feminino",
          affiliatedBeforeReform: true,
        },
        VALUES_JANUARY_2027,
      );
    expect(pay(1000).standardPlan.monthlyContribution).toBeCloseTo(348.6, 2);
    expect(pay(1000).simplifiedPlan.monthlyContribution).toBeCloseTo(191.73, 2);
    expect(pay(20_000).standardPlan.monthlyContribution).toBeCloseTo(1695.11, 2);
  });

  it("pays the partner's smallest pró-labore on the new wage", () => {
    const { pjDetail } = calculateCltVsPj(
      { cltGrossSalary: 3000, monthlyPjOffer: 4000, dependants: 0, pjMonthlyCosts: 0 },
      VALUES_JANUARY_2027,
    );
    expect(pjDetail.proLabore).toBe(1743);
    expect(pjDetail.inssWithheld).toBe(191.73);
  });
});

// What a component renders first is what hydration compares with the prerendered HTML, so it must
// not depend on the day the page is opened.
describe("first render after the year turns", () => {
  function Notice() {
    return createElement(PayrollNotice, { payroll: usePayrollYear() });
  }

  it("keeps the build year in the footer", () => {
    const html = renderOn("2031-01-05T12:00:00-03:00", createElement(Footer));
    expect(html).toContain(`© ${__BUILD_DAY__.slice(0, 4)} Calcule Brasil.`);
    expect(html).toBe(renderOn("2026-12-22T12:00:00-03:00", createElement(Footer)));
  });

  it("keeps the values of the build day", () => {
    expect(renderOn("2031-01-05T12:00:00-03:00", createElement(Notice))).toBe("");
  });
});

describe("the notice", () => {
  const noticeOn = (day: string, wantsLastYear = false) =>
    renderToString(
      createElement(PayrollNotice, {
        payroll: { ...payrollView(day, wantsLastYear), chooseLastYear: () => {} },
        lastYearQuestion: (year: number) => `O pagamento é de ${year}?`,
      }),
    ).replaceAll("<!-- -->", "");

  it("is empty on 31 December", () => {
    expect(noticeOn("2026-12-31")).toBe("");
  });

  it.skipIf(hasTableOf2027).each(["2027-01-01", "2027-01-15"])("on %s names both years", (day) => {
    const html = noticeOn(day);
    expect(html).toContain("A conta ainda usa a tabela do INSS de 2026.");
    expect(html).toContain("a de 2027 não tinha sido publicada");
    expect(html).toMatch(/salário mínimo já é o de 2027, R\$\s1\.743,00/);
    expect(html).toContain("Usar os valores de 2026");
  });

  it("offers the way back from 2026", () => {
    const html = noticeOn("2027-01-15", true);
    expect(html).toMatch(/salário mínimo de R\$\s1\.621,00/);
    expect(html).toContain("Voltar aos valores de 2027");
  });
});
