import type { NetSalaryResult } from "@/lib/calculators/salarioLiquido";
import { formatBRL } from "@/lib/format";

/** The steps every visitor goes through. Only the first one has to be answered. */
export const SALARY_STEPS = ["salary", "dependants", "transport", "overtime"] as const;

export type SalaryStep =
  | (typeof SALARY_STEPS)[number]
  | "dependants-count"
  | "transport-cost"
  | "overtime-hours"
  | "done"
  | "more"
  | "meal"
  | "pension";

const AND = new Intl.ListFormat("pt-BR");

/** Where the difference between gross and net went. The empty discounts stay out. */
export function discountsInWords(result: NetSalaryResult): string {
  const discounts = [
    [result.inssWithheld, "de INSS"],
    [result.estimatedIrpfWithheld, "de IRPF"],
    [result.transportAllowanceDeduction, "de vale-transporte"],
    [result.privatePensionDeduction, "de PGBL"],
  ] as const;
  const taken = discounts
    .filter(([amount]) => amount > 0)
    .map(([amount, name]) => `${formatBRL(amount)} ${name}`);
  if (taken.length === 0) return "";
  return `De ${formatBRL(result.monthlyGrossPay)} saem ${AND.format(taken)}.`;
}
