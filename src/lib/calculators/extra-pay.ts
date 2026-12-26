/**
 * What an employee earns in the month on top of the contract salary: overtime,
 * work on a Sunday or holiday, the night premium, hazard pay (insalubridade) and
 * the weekly rest, which all of them but hazard pay raise.
 *
 * The hour is worth the salary divided by a number that follows the week. The
 * week went from 44 to 42 hours on 2026-12-16 and goes to 40 on 2027-12-16
 * (Emenda Constitucional 141/2026, art. 6º); the divisors, 210 and then 200, are
 * in Decreto 13.173/2026, art. 5º. ⚠️ On 2027-12-16 `FULL_TIME_WEEK` becomes "40h"
 * and the page's option for 42 hours stays only for a payment of 2027, as the one
 * for 44 hours does for 2026 (`scheduleIn`).
 *
 * Every rule here has its source, and what was left out has its reason, in
 * docs/research/2026-12-24-overtime-night-hazard-pay/research.md.
 */

import { roundToCentavos } from "./money";
import type { PayrollValues } from "./payroll-values";

/** The two that end in or are of 44 hours are how the week and 12x36 counted until 2026-12-15. */
export type WorkSchedule = "44h" | "42h" | "40h" | "36h" | "30h" | "12x36" | "12x36-44h";

/**
 * Monthly hours the salary pays for: five times the weekly hours. The decree sets
 * 210 and 200, and TST's Súmula 431 the 200; 220 was the one of the 44-hour week.
 * For 12x36, whose average is 42 hours, no rule names a divisor: 210 is this
 * calculator's reading, explained in the note. Under the 44-hour week the TST used 220.
 */
export const HOURLY_DIVISORS: Record<WorkSchedule, number> = {
  "44h": 220,
  "42h": 210,
  "40h": 200,
  "36h": 180,
  "30h": 150,
  "12x36": 210,
  "12x36-44h": 220,
};

/** The longest week the law allows today. */
export const FULL_TIME_WEEK = "42h" satisfies WorkSchedule;

export const isShiftSchedule = (schedule: WorkSchedule) =>
  schedule === "12x36" || schedule === "12x36-44h";

/** Today's schedules that counted another way until 2026-12-15, while the week had 44 hours. */
const UNTIL_EC_141: readonly (readonly [now: WorkSchedule, before: WorkSchedule])[] = [
  ["42h", "44h"],
  ["12x36", "12x36-44h"],
];

/** The longest week the law allowed while each schedule counted. */
export const weeklyLimitOf = (schedule: WorkSchedule) =>
  UNTIL_EC_141.some(([, before]) => before === schedule) ? 44 : 42;

/** Only a payment of 2026 can be owed by the 44-hour week. */
export const had44HourWeek = (paymentYear: number) => paymentYear <= 2026;

/** `schedule` as it counts for a payment of that year: one of the old week is no longer possible. */
export function scheduleIn(paymentYear: number, schedule: WorkSchedule): WorkSchedule {
  if (had44HourWeek(paymentYear)) return schedule;
  return UNTIL_EC_141.find(([, before]) => before === schedule)?.[0] ?? schedule;
}

/** What to start from for a late payment of that year: all of 2026 but two weeks had 44 hours. */
export function usualScheduleIn(paymentYear: number, schedule: WorkSchedule): WorkSchedule {
  if (!had44HourWeek(paymentYear)) return scheduleIn(paymentYear, schedule);
  return UNTIL_EC_141.find(([now]) => now === schedule)?.[1] ?? schedule;
}

export type HazardGrade = "none" | "minimum" | "medium" | "maximum";

/** CLT, art. 192: shares of the minimum wage, not of the salary. */
export const HAZARD_RATES: Record<HazardGrade, number> = {
  none: 0,
  minimum: 0.1,
  medium: 0.2,
  maximum: 0.4,
};

/** CLT, art. 73, § 1º: a night hour lasts 52 minutes and 30 seconds, so 7 count as 8. */
export const NIGHT_HOUR_FACTOR = 60 / 52.5;

/** Hours between 22h and 5h (CLT, art. 73, § 2º) in a shift that covers the whole night. */
export const NIGHT_HOURS_PER_SHIFT = 7;

/** CLT, art. 73: the least the night premium can be, in percent. */
export const MIN_NIGHT_PREMIUM = 20;

/** Portaria MTE 2.041/2026, art. 11, § 7º: the rest is worth a sixth of what varies in the week. */
export const WEEKLY_REST_SHARE = 1 / 6;

export interface ExtraPayInput {
  schedule: WorkSchedule;
  /** Overtime on a working day, paid with half as much again (CLT, art. 59, § 1º). */
  overtimeHours: number;
  /**
   * Hours on a Sunday or holiday with no day off in return, paid double (TST, Súmula 146). In
   * 12x36, only those outside the schedule: its monthly pay covers the holidays inside it.
   */
  doubleHours: number;
  /** Hours by the clock between 22h and 5h, inside the normal schedule. Not read for 12x36. */
  nightHours: number;
  /** 12x36 only: shifts worked in the month. */
  shifts: number;
  /** 12x36 only: the shifts cover the whole night, as from 19h to 7h. */
  isNightShift: boolean;
  /** In percent. Collective agreements often set more than the legal 20. */
  nightPremium: number;
  hazardGrade: HazardGrade;
  /** What the visitor filled in is habitual, so it also raises the weekly rest. */
  isHabitual: boolean;
}

export interface ExtraPayResult {
  divisor: number;
  /** The hour that overtime and night work are paid on: salary plus hazard pay. */
  baseHour: number;
  hazardPay: number;
  overtimePay: number;
  doublePay: number;
  /** Night hours after the 52 min 30 s rule. */
  countedNightHours: number;
  nightPay: number;
  weeklyRestPay: number;
  total: number;
  /**
   * 12x36 only: hours above the month's average limit, in a month of 31 days, the
   * longest there is. Decreto 13.173/2026, art. 3º, has them compensated or paid,
   * as the collective agreement says, so they are reported and not added.
   */
  shiftHoursOverLimit: number;
}

const SHIFT_HOURS = 12;
const LONGEST_MONTH_DAYS = 31;

const atLeastZero = (value: number) => Math.max(value, 0);

export function calculateExtraPay(
  monthlyGrossSalary: number,
  input: ExtraPayInput,
  { minimumWage }: PayrollValues,
): ExtraPayResult {
  const salary = atLeastZero(monthlyGrossSalary);
  const isShiftWork = isShiftSchedule(input.schedule);
  const divisor = HOURLY_DIVISORS[input.schedule];

  const hazardPay = roundToCentavos(minimumWage.amount * HAZARD_RATES[input.hazardGrade]);
  // TST, OJ 47 of the SDI-1 for overtime, and Súmula 139 for the rest: hazard pay is salary.
  const baseHour = (salary + hazardPay) / divisor;

  const overtime = baseHour * 1.5 * atLeastZero(input.overtimeHours);
  const double = baseHour * 2 * atLeastZero(input.doubleHours);

  // In 12x36 what runs past 5h counts as compensated (CLT, art. 59-A, parágrafo único).
  const shifts = isShiftWork ? atLeastZero(input.shifts) : 0;
  const shiftNightHours = input.isNightShift ? shifts * NIGHT_HOURS_PER_SHIFT : 0;
  const clockNightHours = isShiftWork ? shiftNightHours : atLeastZero(input.nightHours);
  const countedNightHours = clockNightHours * NIGHT_HOUR_FACTOR;
  const night = baseHour * (atLeastZero(input.nightPremium) / 100) * countedNightHours;

  // The same parágrafo único has the monthly pay of 12x36 cover the rest that its own hours earn,
  // the night ones among them. Overtime is outside those hours.
  const habitual = overtime + double + (isShiftWork ? 0 : night);
  const weeklyRest = input.isHabitual ? habitual * WEEKLY_REST_SHARE : 0;

  const overtimePay = roundToCentavos(overtime);
  const doublePay = roundToCentavos(double);
  const nightPay = roundToCentavos(night);
  const weeklyRestPay = roundToCentavos(weeklyRest);

  const monthlyLimit = (weeklyLimitOf(input.schedule) * LONGEST_MONTH_DAYS) / 7;

  return {
    divisor,
    baseHour,
    hazardPay,
    overtimePay,
    doublePay,
    countedNightHours,
    nightPay,
    weeklyRestPay,
    total: roundToCentavos(hazardPay + overtimePay + doublePay + nightPay + weeklyRestPay),
    shiftHoursOverLimit: atLeastZero(shifts * SHIFT_HOURS - monthlyLimit),
  };
}
