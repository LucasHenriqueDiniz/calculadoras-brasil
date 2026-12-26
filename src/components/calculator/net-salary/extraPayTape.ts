import type { TapeRow } from "@/components/calculator/ResultTape";
import {
  HAZARD_RATES,
  MIN_NIGHT_PREMIUM,
  NIGHT_HOURS_PER_SHIFT,
  isShiftSchedule,
  weeklyLimitOf,
  type ExtraPayInput,
  type ExtraPayResult,
} from "@/lib/calculators/extra-pay";
import type { PayrollValues } from "@/lib/calculators/payroll-values";
import { formatBRL } from "@/lib/format";

/** 10 as "10", 7.25 as "7,25": the number the visitor typed. */
const formatTyped = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });

const formatHours = (hours: number) => `${formatTyped(hours)} h`;

/** The hour is not rounded in the sum, so the printed one times the hours can miss a few centavos. */
const formatHoursAt = (hours: number, hourPay: number) =>
  `${formatHours(hours)} a cerca de ${formatBRL(hourPay)}.`;

const LIST = new Intl.ListFormat("pt-BR");

/** Names only what the visitor has, so that the line explains its own amount. */
function weeklyRestNote(input: ExtraPayInput, result: ExtraPayResult): string {
  const isShiftWork = isShiftSchedule(input.schedule);
  const sources = [
    result.overtimePay > 0 ? "das horas extras" : null,
    result.doublePay > 0 ? "das horas em domingo ou feriado" : null,
    result.nightPay > 0 && !isShiftWork ? "do adicional noturno" : null,
  ].filter((source) => source !== null);
  const note = `Um sexto ${LIST.format(sources)}.`;
  return isShiftWork && result.nightPay > 0
    ? `${note} O do adicional noturno já está no salário da escala.`
    : note;
}

/** What the tape prints between the salary and the month's gross. Zero lines stay out. */
export function extraPayRows(
  monthlyGrossSalary: number,
  input: ExtraPayInput,
  result: ExtraPayResult,
  { minimumWage }: PayrollValues,
): TapeRow[] {
  const divided =
    result.hazardPay > 0
      ? `(${formatBRL(monthlyGrossSalary)} + insalubridade)`
      : formatBRL(monthlyGrossSalary);
  const hour = `Hora normal: ${formatBRL(result.baseHour)}, que é ${divided} ÷ ${result.divisor}.`;
  const clockNightHours = isShiftSchedule(input.schedule)
    ? input.shifts * NIGHT_HOURS_PER_SHIFT
    : input.nightHours;

  const rows: (TapeRow & { amount: number })[] = [
    {
      label: "Insalubridade",
      amount: result.hazardPay,
      value: `+ ${formatBRL(result.hazardPay)}`,
      subtext: `${formatTyped(HAZARD_RATES[input.hazardGrade] * 100)}% do salário mínimo de ${formatBRL(minimumWage.amount)}.`,
    },
    {
      label: "Horas extras a 50%",
      amount: result.overtimePay,
      value: `+ ${formatBRL(result.overtimePay)}`,
      subtext: `${formatHoursAt(input.overtimeHours, result.baseHour * 1.5)} ${hour}`,
    },
    {
      label: "Horas em domingo ou feriado",
      amount: result.doublePay,
      value: `+ ${formatBRL(result.doublePay)}`,
      subtext: `${formatHoursAt(input.doubleHours, result.baseHour * 2)} ${hour}`,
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
      subtext: weeklyRestNote(input, result),
    },
  ];

  return rows.flatMap(({ amount, ...row }) => (amount > 0 ? [row] : []));
}

/** What the visitor should know before trusting the sum. */
export function extraPayWarnings(input: ExtraPayInput, result: ExtraPayResult): string[] {
  const warnings: string[] = [];
  if (result.countedNightHours > 0 && input.nightPremium < MIN_NIGHT_PREMIUM) {
    warnings.push(
      `O adicional noturno é de pelo menos ${MIN_NIGHT_PREMIUM}% (CLT, art. 73), e a conta está com ${formatTyped(input.nightPremium)}%.`,
    );
  }
  // Hours the calculator does not add on its own: the agreement decides what they become.
  if (result.shiftHoursOverLimit > 0) {
    warnings.push(
      `Sem intervalo de descanso, ${formatTyped(input.shifts)} plantões de 12 horas passam da média de ${weeklyLimitOf(input.schedule)} horas por semana em pelo menos ${formatHours(result.shiftHoursOverLimit)} no mês. Se você tira o intervalo, desconte essas horas. Sua convenção diz se o que sobra vira folga ou hora extra. Se for pago, some em "Horas extras a 50%".`,
    );
  }
  return warnings;
}
