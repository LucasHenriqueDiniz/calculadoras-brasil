/**
 * Days are read in Brasília, never in the visitor's or the build machine's timezone: a new minimum
 * wage is in force from midnight there, and Workers Builds runs in UTC.
 */
const brasiliaDay = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The day as YYYY-MM-DD, which compares as text. */
export function dayInBrasilia(date: Date): string {
  const parts = new Map(brasiliaDay.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.get("year")}-${parts.get("month")}-${parts.get("day")}`;
}

/**
 * Today, and never before the build: a visitor whose clock is behind would otherwise lose the values
 * the page was built with. Not for a first render, which has to match the prerendered HTML: that one
 * uses `__BUILD_DAY__` alone.
 */
export function currentDay(): string {
  const today = dayInBrasilia(new Date());
  return today > __BUILD_DAY__ ? today : __BUILD_DAY__;
}
