import { calculateTaxFreeBenefits } from "@/lib/calculators/beneficiosFiscais";
import { calculateCarCost } from "@/lib/calculators/carCost";
import { calculateCltVsPj } from "@/lib/calculators/cltVsPj";
import { EXAMPLE_TARIFF, calculateElectricityBill } from "@/lib/calculators/electricityBill";
import { calculateInssAutonomo } from "@/lib/calculators/inssAutonomo";
import { compareIrpfRegimes } from "@/lib/calculators/irpf";
import { calculateLivingAloneCost } from "@/lib/calculators/livingAlone";
import { calculateMovingCost } from "@/lib/calculators/movingCost";
import { calculatePetCost } from "@/lib/calculators/petCost";
import { calculateSupplementaryPension } from "@/lib/calculators/previdenciaComplementar";
import type { PayrollValues } from "@/lib/calculators/payroll-values";
import { calculateNetSalary } from "@/lib/calculators/salarioLiquido";
import { calculateSubscriptions } from "@/lib/calculators/subscriptions";
import { formatBRL } from "@/lib/format";
import * as defaults from "./calculator-defaults";

/** What a calculator answers when it opens, as the home page's display shows it. */
export interface CalculatorExample {
  value: string;
  /** Reads after the value: "R$ 1.582,85 por mês". */
  unit: string;
  /** What the value is made of, or what it came from. */
  lines: { label: string; value: string }[];
}

const MAX_LINES = 5;

const withId = <T>(items: readonly T[]) => items.map((item, id) => ({ ...item, id: String(id) }));

/** The largest costs of a breakdown. */
function largest(rows: readonly { label: string; monthly: number }[]) {
  return [...rows]
    .filter((row) => row.monthly > 0)
    .sort((a, b) => b.monthly - a.monthly)
    .slice(0, MAX_LINES)
    .map(({ label, monthly }) => ({ label, value: formatBRL(monthly) }));
}

/**
 * Each calculator run with the values it opens with, by slug. The home page calls this from its
 * loader, so the calculators reach the visitor's browser only on their own pages.
 */
export function calculatorExamples(values: PayrollValues): Record<string, CalculatorExample> {
  const car = calculateCarCost(defaults.CAR_DEFAULTS);
  const livingAlone = calculateLivingAloneCost(defaults.LIVING_ALONE_DEFAULTS);
  const bill = calculateElectricityBill({
    tariff: EXAMPLE_TARIFF,
    appliances: withId(defaults.APPLIANCE_DEFAULTS),
  });
  const subscriptions = calculateSubscriptions(withId(defaults.SUBSCRIPTION_DEFAULTS));
  const moving = calculateMovingCost(defaults.MOVING_DEFAULTS);
  const pet = calculatePetCost(defaults.PET_DEFAULTS);
  const regimes = compareIrpfRegimes(defaults.IRPF_DEFAULTS);
  const irpf = regimes[regimes.better];
  const salary = calculateNetSalary(defaults.SALARY_DEFAULTS, values);
  const inss = calculateInssAutonomo(defaults.INSS_DEFAULTS, values);
  const contracts = calculateCltVsPj(defaults.CLT_VS_PJ_DEFAULTS, values);
  const pension = calculateSupplementaryPension(defaults.PENSION_DEFAULTS);
  const benefits = calculateTaxFreeBenefits(defaults.BENEFITS_DEFAULTS, values);

  return {
    "custo-carro": {
      value: formatBRL(car.monthlyTotal),
      unit: "por mês",
      lines: largest(car.breakdown),
    },
    "morar-sozinho": {
      value: formatBRL(livingAlone.monthlyTotal),
      unit: "por mês",
      lines: largest(livingAlone.breakdown),
    },
    "conta-de-luz": {
      value: formatBRL(bill.totalCostPerMonth),
      unit: "por mês",
      lines: largest(
        bill.appliances.map(({ name, costPerMonth }) => ({ label: name, monthly: costPerMonth })),
      ),
    },
    assinaturas: {
      value: formatBRL(subscriptions.monthlyTotal),
      unit: "por mês",
      lines: largest(subscriptions.items.map(({ name, monthly }) => ({ label: name, monthly }))),
    },
    "custo-mudanca": {
      value: formatBRL(moving.total),
      unit: "no total",
      lines: largest(moving.breakdown),
    },
    "custo-pet": {
      value: formatBRL(pet.monthlyTotal),
      unit: "por mês",
      lines: largest(pet.breakdown),
    },
    "irpf-2026": {
      value: formatBRL(irpf.calculatedTax),
      unit: "de imposto no ano",
      lines: [
        { label: "Renda bruta anual", value: formatBRL(irpf.grossAnnualIncome) },
        { label: "Declaração completa", value: formatBRL(regimes.legal.calculatedTax) },
        { label: "Declaração simplificada", value: formatBRL(regimes.simplified.calculatedTax) },
      ],
    },
    "salario-liquido": {
      value: formatBRL(salary.monthlyNetSalary),
      unit: "por mês",
      lines: [
        { label: "Salário bruto", value: formatBRL(salary.monthlyGrossSalary) },
        { label: "INSS", value: `- ${formatBRL(salary.inssWithheld)}` },
        { label: "Imposto de renda", value: `- ${formatBRL(salary.estimatedIrpfWithheld)}` },
      ],
    },
    "inss-autonomo": {
      value: formatBRL(inss.standardPlan.monthlyContribution),
      unit: "por mês no plano de 20%",
      lines: [
        { label: "Renda mensal", value: formatBRL(inss.grossMonthlyIncome) },
        { label: "Plano de 11%", value: formatBRL(inss.simplifiedPlan.monthlyContribution) },
        { label: "Diferença por ano", value: formatBRL(inss.annualCostDifference) },
      ],
    },
    "clt-vs-pj": {
      value: formatBRL(contracts.analysis.monthlyDifference),
      unit: contracts.analysis.cltIsBetter ? "a mais por mês na CLT" : "a mais por mês como PJ",
      lines: [
        { label: "CLT, com 13º, férias e FGTS", value: formatBRL(contracts.cltWithBenefits) },
        { label: "PJ, sem impostos e custos", value: formatBRL(contracts.pjNet) },
        { label: "Para igualar a CLT", value: formatBRL(contracts.breakEvenPjOffer) },
      ],
    },
    "previdencia-complementar": {
      value: formatBRL(pension.balanceAtHorizon),
      unit: `em ${defaults.PENSION_DEFAULTS.yearsToRetirement} anos`,
      lines: [
        { label: "Contribuição mensal", value: formatBRL(pension.monthlyPgblContribution) },
        { label: "Imposto a menos no ano", value: formatBRL(pension.annualIrpfSaving) },
        { label: "Saldo em 10 anos", value: formatBRL(pension.balanceAt10Years) },
      ],
    },
    "beneficios-fiscais": {
      value: formatBRL(benefits.equivalentGrossRaise),
      unit: "de aumento bruto para ter o mesmo",
      lines: [
        { label: "Vale-refeição", value: formatBRL(benefits.monthlyMealAllowance) },
        { label: "INSS e IR do aumento", value: formatBRL(benefits.taxesOnEquivalentRaise) },
      ],
    },
  };
}
