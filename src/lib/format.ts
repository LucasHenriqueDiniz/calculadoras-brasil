export const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatBRL(value: number): string {
  if (!Number.isFinite(value)) return brlFormatter.format(0);
  return brlFormatter.format(value);
}

export function formatNumber(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** 55.19 as "55,2%": the value is already in percent. */
export function formatPercent(percent: number, digits = 1): string {
  return `${formatNumber(percent, digits)}%`;
}

const longDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * An ISO calendar date ("2026-10-18") as a visitor reads it ("18 de outubro de
 * 2026"). Read and formatted in UTC: at midnight UTC the date is already the
 * previous day in Brasília, and a page revised on the 18th would say the 17th.
 */
export function formatLongDate(isoDate: string): string {
  return longDateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });

/** "2026-10-10" as "10/10/2026", in UTC for the same reason as formatLongDate. */
export function formatShortDate(isoDate: string): string {
  return shortDateFormatter.format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`));
}

const monthFormatter = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" });

/** A month from 1 to 12 as its name ("agosto"). */
export function formatMonth(month: number): string {
  return monthFormatter.format(new Date(Date.UTC(2026, month - 1, 1)));
}

/**
 * Parse a string with brazilian number format (1.234,56) or plain (1234.56)
 * into a finite number. Returns 0 for invalid input.
 *
 * A dot before three digits separates thousands, except after a lone zero: no
 * amount is written "0.855" to mean 855, and a tariff per kWh is.
 */
export function parseBRNumber(raw: string): number {
  if (!raw) return 0;
  const digits = raw.replace(/[R$\s]/g, "");
  const isBelowOne = /^0*\.\d+$/.test(digits);
  const ungrouped = isBelowOne ? digits : digits.replace(/\.(?=\d{3}(\D|$))/g, "");
  const cleaned = ungrouped.replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

/** 10 as "10", 7.25 as "7,25": a count or a measure as someone would write it. */
export function formatPlain(value: number): string {
  return value.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}
