/**
 * The payroll calculators on the values of 2026, for the tests whose expected figures were worked
 * out by hand on them. Named dates and not today's, so that no test changes when a year turns.
 */
import * as benefits from "../src/lib/calculators/beneficiosFiscais";
import * as cltVsPj from "../src/lib/calculators/cltVsPj";
import * as extraPay from "../src/lib/calculators/extra-pay";
import * as inss from "../src/lib/calculators/inss";
import * as selfEmployed from "../src/lib/calculators/inssAutonomo";
import { payrollValuesOn } from "../src/lib/calculators/payroll-values";
import * as netSalary from "../src/lib/calculators/salarioLiquido";

export const VALUES_2026 = payrollValuesOn("2026-12-31");
/** From 1 January until the INSS table of 2027 is out: the new wage and the old table. */
export const VALUES_JANUARY_2027 = {
  minimumWage: payrollValuesOn("2027-01-01").minimumWage,
  inss: VALUES_2026.inss,
};

export const MINIMUM_WAGE = VALUES_2026.minimumWage.amount;
export const INSS_CEILING = VALUES_2026.inss.ceiling;
export const MAX_PARTNER_INSS = cltVsPj.maxPartnerInss(VALUES_2026.inss);

type FirstArgument<F extends (...args: never[]) => unknown> = Parameters<F>[0];

export const calculateEmployeeInss = (grossSalary: number) =>
  inss.calculateEmployeeInss(grossSalary, VALUES_2026.inss);

export const calculateInssAutonomo = (
  input: FirstArgument<typeof selfEmployed.calculateInssAutonomo>,
) => selfEmployed.calculateInssAutonomo(input, VALUES_2026);

export const buildPlanComparisonTable = (
  incomes: readonly number[],
  years: number,
  sex: "masculino" | "feminino",
  affiliatedBeforeReform: boolean,
) =>
  selfEmployed.buildPlanComparisonTable(incomes, years, sex, affiliatedBeforeReform, VALUES_2026);

export const calculateExtraPay = (grossSalary: number, input: extraPay.ExtraPayInput) =>
  extraPay.calculateExtraPay(grossSalary, input, VALUES_2026);

export const calculateNetSalary = (input: netSalary.NetSalaryInput) =>
  netSalary.calculateNetSalary(input, VALUES_2026);

export const buildNetSalaryTable = (grossSalaries: readonly number[], dependants = 0) =>
  netSalary.buildNetSalaryTable(grossSalaries, VALUES_2026, dependants);

export const buildOvertimeTable = (grossSalaries: readonly number[], overtimeHours: number) =>
  netSalary.buildOvertimeTable(grossSalaries, overtimeHours, VALUES_2026);

export const simplifiedRouteCeiling = (dependants = 0) =>
  netSalary.simplifiedRouteCeiling(VALUES_2026.inss, dependants);

export const calculateTaxFreeBenefits = (input: benefits.TaxFreeBenefitsInput) =>
  benefits.calculateTaxFreeBenefits(input, VALUES_2026);

export const buildBenefitEquivalenceTable = (salaries: readonly number[], mealAllowance: number) =>
  benefits.buildBenefitEquivalenceTable(salaries, mealAllowance, VALUES_2026);

export const calculateCltVsPj = (input: cltVsPj.CltVsPjInput) =>
  cltVsPj.calculateCltVsPj(input, VALUES_2026);

export const buildBreakEvenTable = (
  grossSalaries: readonly number[],
  monthlyCosts: number,
  dependants = 0,
) => cltVsPj.buildBreakEvenTable(grossSalaries, monthlyCosts, VALUES_2026, dependants);
