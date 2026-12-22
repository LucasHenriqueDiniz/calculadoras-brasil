/**
 * Years are read in Brasília, never in the visitor's or the build machine's timezone: a new
 * minimum wage is in force from midnight there, and Workers Builds runs in UTC.
 */
const brasiliaYear = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
});

export function yearInBrasilia(date: Date): number {
  return Number(brasiliaYear.format(date));
}
