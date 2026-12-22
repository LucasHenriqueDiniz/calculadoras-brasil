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

/** The year `today` falls in when it is later than `referenceYear`, and null while it is not. */
export function yearAfterReference(referenceYear: number, today: Date): number | null {
  const currentYear = yearInBrasilia(today);
  return currentYear > referenceYear ? currentYear : null;
}
