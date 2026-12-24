import type { TapeRow } from "@/components/calculator/ResultTape";
import {
  HAZARD_RATES,
  NIGHT_HOURS_PER_SHIFT,
  type ExtraPayInput,
  type ExtraPayResult,
} from "@/lib/calculators/extra-pay";
import { MINIMUM_WAGE } from "@/lib/calculators/inss-constants";
import { formatBRL } from "@/lib/format";

/** 10 as "10", 7.25 as "7,25": the number the visitor typed, so that the line adds up. */
const formatTyped = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

const formatHours = (hours: number) => `${formatTyped(hours)} h`;

/** What the tape prints between the salary and the month's gross. Zero lines stay out. */
export function extraPayRows(
  monthlyGrossSalary: number,
  input: ExtraPayInput,
  result: ExtraPayResult,
): TapeRow[] {
  const divided =
    result.hazardPay > 0
      ? `(${formatBRL(monthlyGrossSalary)} + insalubridade)`
      : formatBRL(monthlyGrossSalary);
  const hour = `Hora normal: ${formatBRL(result.baseHour)}, que é ${divided} ÷ ${result.divisor}.`;
  const clockNightHours =
    input.schedule === "12x36" ? input.shifts * NIGHT_HOURS_PER_SHIFT : input.nightHours;

  const rows: (TapeRow & { amount: number })[] = [
    {
      label: "Insalubridade",
      amount: result.hazardPay,
      value: `+ ${formatBRL(result.hazardPay)}`,
      subtext: `${formatTyped(HAZARD_RATES[input.hazardGrade] * 100)}% do salário mínimo de ${formatBRL(MINIMUM_WAGE)}.`,
    },
    {
      label: "Horas extras a 50%",
      amount: result.overtimePay,
      value: `+ ${formatBRL(result.overtimePay)}`,
      subtext: `${formatHours(input.overtimeHours)} × ${formatBRL(result.baseHour * 1.5)}. ${hour}`,
    },
    {
      label: "Horas em domingo ou feriado",
      amount: result.doublePay,
      value: `+ ${formatBRL(result.doublePay)}`,
      subtext: `${formatHours(input.doubleHours)} × ${formatBRL(result.baseHour * 2)}. ${hour}`,
    },
    {
      label: "Adicional noturno",
      amount: result.nightPay,
      value: `+ ${formatBRL(result.nightPay)}`,
      subtext: `${formatHours(clockNightHours)} no relógio contam como ${formatHours(result.countedNightHours)}. ${formatTyped(input.nightPremium)}% sobre a hora normal de ${formatBRL(result.baseHour)}.`,
    },
    {
      label: "Reflexo no descanso semanal (DSR)",
      amount: result.weeklyRestPay,
      value: `+ ${formatBRL(result.weeklyRestPay)}`,
      subtext:
        input.schedule === "12x36"
          ? "Um sexto das horas extras. O do adicional noturno já está no salário da escala."
          : "Um sexto das horas extras e do adicional noturno.",
    },
  ];

  return rows.flatMap(({ amount, ...row }) => (amount > 0 ? [row] : []));
}

/** The 12x36 month that passes the average: hours the calculator does not add on its own. */
export function shiftWarnings(input: ExtraPayInput, result: ExtraPayResult): string[] {
  if (result.shiftHoursOverLimit <= 0) return [];
  return [
    `${formatTyped(input.shifts)} plantões de 12 horas passam da média de 42 horas por semana: são pelo menos ${formatHours(result.shiftHoursOverLimit)} a mais no mês. Sua convenção diz se viram folga ou hora extra. Se forem pagas, some em "Horas extras a 50%". Intervalo de descanso que você tira não conta.`,
  ];
}
