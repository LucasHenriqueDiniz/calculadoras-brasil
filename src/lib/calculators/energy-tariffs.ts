/**
 * Residential electricity tariffs per distributor, from ANEEL's "Tarifas de Aplicação" (B1,
 * residencial, convencional). Pure: every date is an argument, nothing here reads a clock or the
 * network. The snapshot these functions read is built by scripts/refresh-aneel-snapshot.mjs.
 *
 * Values stay in R$/MWh, as ANEEL publishes them, until a function returns R$/kWh.
 */

/** One tariff period: from `start` to `end`, both inclusive, ISO dates. */
export interface TariffPeriod {
  start: string;
  end: string;
  tusdMwh: number;
  teMwh: number;
  /** The homologating resolution, as "3.592/2026", or null when ANEEL left it blank. */
  resolution: string | null;
}

export type StateSource = "aneel" | "cnpj";

export interface DistributorTariffs {
  /** `SigAgente`, as ANEEL spells it on the period in force. */
  agent: string;
  cnpj: string;
  uf: string | null;
  /**
   * "aneel": ANEEL's call-centre dataset, which covers the concessionaires.
   * "cnpj": the state of the head office in the CNPJ register, used for the cooperatives.
   */
  stateSource: StateSource | null;
  /** The head office's city, from the CNPJ register, for the cooperatives only. */
  city: string | null;
  periods: TariffPeriod[];
}

export interface TariffSnapshot {
  /** The date "in force" and "a year before" are measured from. */
  referenceDate: string;
  /** `DatGeracaoConjuntoDados` of the ANEEL rows read. */
  datasetDate: string;
  distributors: DistributorTariffs[];
}

export interface RawTariffRow {
  agent: string;
  cnpj: string;
  start: string;
  end: string;
  tusdMwh: number;
  teMwh: number;
  resolution: string | null;
}

export interface RankedDistributor {
  rank: number;
  agent: string;
  uf: string | null;
  city: string | null;
  kwh: number;
  /** null when no period covers the same date a year before. */
  kwhYearBefore: number | null;
  /** Percentage, one decimal; null when `kwhYearBefore` is. */
  changePct: number | null;
  /** Start of the period in force. */
  since: string;
  resolution: string | null;
}

/** Agents ANEEL publishes that are not a distributor a visitor can be served by. */
const NOT_A_DISTRIBUTOR = new Set(["NÃO INFORMADO"]);

export function isDistributorAgent(agent: string): boolean {
  return !NOT_A_DISTRIBUTOR.has(agent.toUpperCase());
}

const RESOLUTION_NUMBER = /N[º°O]\s*([\d.]+)/i;
const RESOLUTION_YEAR = /(\d{4})\s*$/;

/** "RESOLUÇÃO HOMOLOGATÓRIA Nº 3.592, DE 23 DE JUNHO DE 2026" -> "3.592/2026". */
export function shortResolution(text: string | null): string | null {
  if (!text) return null;
  const number = RESOLUTION_NUMBER.exec(text)?.[1];
  const year = RESOLUTION_YEAR.exec(text.trim())?.[1];
  if (!number) return null;
  return year ? `${number}/${year}` : number;
}

export function kwhPrice(period: Pick<TariffPeriod, "tusdMwh" | "teMwh">): number {
  return Math.round(((period.tusdMwh + period.teMwh) / 1000) * 100_000) / 100_000;
}

/** "3.592/2026" -> 2026003592, so that resolutions sort by year and number. */
function resolutionOrder(resolution: string | null): number {
  const [number, year] = (resolution ?? "").replaceAll(".", "").split("/").map(Number);
  return (year || 0) * 1_000_000 + (number || 0);
}

/** What is left of `period` once `later` holds on its own days: nothing, one piece or two. */
function outside(period: TariffPeriod, later: TariffPeriod): TariffPeriod[] {
  if (later.start > period.end || later.end < period.start) return [period];
  return [
    { ...period, end: previousDay(later.start) },
    { ...period, start: nextDay(later.end) },
  ].filter((piece) => piece.start <= piece.end);
}

/**
 * Leaves one tariff on each day. ANEEL's rows overlap in two ways: a tariff that ends on the day
 * its successor starts (EAC and ERO on 2026-12-12), and two resolutions for the same dates (CEA,
 * 2021-11-30 to 2021-12-16). The later one holds, as in the live lookup of the server's adapter,
 * and a longer tariff resumes after a shorter one that ran inside it.
 */
export function trimOverlaps(periods: readonly TariffPeriod[]): TariffPeriod[] {
  const sorted = [...periods].sort(
    (a, b) =>
      a.start.localeCompare(b.start) ||
      resolutionOrder(a.resolution) - resolutionOrder(b.resolution),
  );
  return sorted
    .flatMap((period, i) =>
      sorted
        .slice(i + 1)
        .reduce(
          (pieces, later) => pieces.flatMap((piece) => outside(piece, later)),
          [{ ...period }],
        ),
    )
    .sort((a, b) => a.start.localeCompare(b.start));
}

/**
 * Joins consecutive periods that carry the same resolution and the same values into one. ANEEL
 * split the 2025 cycle at 2026-01-01 for several distributors (COPEL-DIS: 19 rows, 18 periods),
 * and a reader should see one tariff there, not two identical ones.
 */
export function mergeRepeatedPeriods(periods: readonly TariffPeriod[]): TariffPeriod[] {
  const sorted = [...periods].sort((a, b) => a.start.localeCompare(b.start));
  const merged: TariffPeriod[] = [];
  for (const period of sorted) {
    const last = merged[merged.length - 1];
    if (
      last &&
      last.resolution === period.resolution &&
      last.tusdMwh === period.tusdMwh &&
      last.teMwh === period.teMwh &&
      nextDay(last.end) === period.start
    ) {
      merged[merged.length - 1] = { ...last, end: period.end };
    } else {
      merged.push({ ...period });
    }
  }
  return merged;
}

/**
 * The distributors with a period in force on `referenceDate`, each with its own history, plus the
 * agents in `keepLapsed` whose last tariff ended before ANEEL published the next.
 *
 * An agent in `keepLapsed` is still left out when its CNPJ has a tariff in force under another
 * name: ANEEL renamed it, and its old name would show an ended tariff for good.
 *
 * A history is keyed by CNPJ **and** agent name (case aside), because mergers reused both: the
 * "CPFL Santa Cruz" in force today carries CPFL Jaguari's former CNPJ, and an older "CPFL SANTA
 * CRUZ" had another. Keying by either alone would splice two concession areas into one line.
 */
export function groupByDistributor(
  rows: readonly RawTariffRow[],
  referenceDate: string,
  keepLapsed: readonly string[] = [],
): Omit<DistributorTariffs, "uf" | "stateSource" | "city">[] {
  const keyOf = (row: RawTariffRow) => `${row.cnpj}|${row.agent.toUpperCase()}`;
  const byKey = new Map<string, RawTariffRow[]>();
  for (const row of rows) {
    if (!isDistributorAgent(row.agent)) continue;
    const list = byKey.get(keyOf(row)) ?? [];
    list.push(row);
    byKey.set(keyOf(row), list);
  }

  const inForce = [...byKey.values()].flatMap(
    (list) => list.find((row) => row.start <= referenceDate && row.end >= referenceDate) ?? [],
  );
  const lapsed = keepLapsed.flatMap((agent) => {
    const [last] = rows
      .filter((row) => row.agent === agent && row.end < referenceDate)
      .sort((a, b) => b.end.localeCompare(a.end));
    const replaced = inForce.some((row) => row.agent === agent || row.cnpj === last?.cnpj);
    return last && !replaced ? [last] : [];
  });

  return [...inForce, ...lapsed]
    .map((latest) => ({
      agent: latest.agent,
      cnpj: latest.cnpj,
      periods: mergeRepeatedPeriods(
        trimOverlaps(
          (byKey.get(keyOf(latest)) ?? []).map(({ start, end, tusdMwh, teMwh, resolution }) => ({
            start,
            end,
            tusdMwh,
            teMwh,
            resolution,
          })),
        ),
      ),
    }))
    .sort((a, b) => a.agent.localeCompare(b.agent, "pt-BR"));
}

export function periodOn(periods: readonly TariffPeriod[], date: string): TariffPeriod | null {
  return periods.find((period) => period.start <= date && period.end >= date) ?? null;
}

/** The same calendar day a year earlier; 29 February falls back to the 28th. */
export function yearBefore(date: string): string {
  const [year, month, day] = date.split("-");
  const previous = String(Number(year) - 1);
  if (month === "02" && day === "29") return `${previous}-02-28`;
  return `${previous}-${month}-${day}`;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

/** Calendar arithmetic on the ISO string, so this module never constructs a Date. */
export function nextDay(date: string): string {
  let [year, month, day] = date.split("-").map(Number);
  day += 1;
  if (day > daysInMonth(year, month)) {
    day = 1;
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Every distributor with a tariff in force on `date`, most expensive first, as ANEEL's own
 * ranking orders them. Ties share neither rank nor order by accident: they fall back to the
 * agent name.
 */
export function rankByTariff(
  distributors: readonly DistributorTariffs[],
  date: string,
): RankedDistributor[] {
  const before = yearBefore(date);
  const rows = distributors.flatMap((distributor) => {
    const now = periodOn(distributor.periods, date);
    if (!now) return [];
    const then = periodOn(distributor.periods, before);
    const kwh = kwhPrice(now);
    const kwhYearBefore = then ? kwhPrice(then) : null;
    return [
      {
        agent: distributor.agent,
        uf: distributor.uf,
        city: distributor.city,
        kwh,
        kwhYearBefore,
        changePct:
          kwhYearBefore === null ? null : Math.round((kwh / kwhYearBefore - 1) * 1000) / 10,
        since: now.start,
        resolution: now.resolution,
      },
    ];
  });

  return rows
    .sort((a, b) => b.kwh - a.kwh || a.agent.localeCompare(b.agent, "pt-BR"))
    .map((row, index) => ({ rank: index + 1, ...row }));
}

export function median(values: readonly number[]): number {
  if (values.length === 0) throw new Error("The median of no values is undefined.");
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export type RankedSummaryRow = Pick<
  RankedDistributor,
  "agent" | "uf" | "city" | "kwh" | "changePct" | "since" | "resolution"
>;

/**
 * The handful of figures the ranking page states in prose, in its title and in its FAQ. Kept apart
 * from the full ranking so the page's <head> can carry them without the 1,670-period history: route
 * heads are not code-split, and the history would ride in every page's JavaScript.
 */
export interface TariffSummary {
  referenceDate: string;
  count: number;
  most: RankedSummaryRow;
  least: RankedSummaryRow;
  medianKwh: number;
  /** How many distributors had a tariff on both dates, so a change. */
  withChange: number;
  medianChangePct: number;
  roseTenOrMore: number;
  fell: number;
  biggestRise: RankedSummaryRow;
}

const summaryRow = ({
  agent,
  uf,
  city,
  kwh,
  changePct,
  since,
  resolution,
}: RankedDistributor): RankedSummaryRow => ({ agent, uf, city, kwh, changePct, since, resolution });

export function summarizeRanking(
  ranked: readonly RankedDistributor[],
  referenceDate: string,
): TariffSummary {
  if (ranked.length === 0)
    throw new Error("A ranking with no distributor has nothing to summarise.");
  const changes = ranked.flatMap((row) => (row.changePct === null ? [] : [row.changePct]));
  const biggestRise = ranked.reduce((top, row) =>
    (row.changePct ?? -Infinity) > (top.changePct ?? -Infinity) ? row : top,
  );
  return {
    referenceDate,
    count: ranked.length,
    most: summaryRow(ranked[0]),
    least: summaryRow(ranked[ranked.length - 1]),
    medianKwh: Math.round(median(ranked.map((row) => row.kwh)) * 100_000) / 100_000,
    withChange: changes.length,
    medianChangePct: Math.round(median(changes) * 10) / 10,
    roseTenOrMore: changes.filter((change) => change >= 10).length,
    fell: changes.filter((change) => change < 0).length,
    biggestRise: summaryRow(biggestRise),
  };
}

// --- One distributor's page -------------------------------------------------------------------

export type HistoryEntry =
  | {
      kind: "period";
      start: string;
      end: string;
      kwh: number;
      tusdKwh: number;
      teKwh: number;
      resolution: string | null;
      /** Against the period right before; null for the first one and after a gap. */
      changePct: number | null;
    }
  | { kind: "gap"; start: string; end: string };

const round5 = (value: number) => Math.round(value * 100_000) / 100_000;
const pctChange = (now: number, before: number) => Math.round((now / before - 1) * 1000) / 10;

/** The day before an ISO date, by the same string arithmetic as `nextDay`. */
export function previousDay(date: string): string {
  let [year, month, day] = date.split("-").map(Number);
  day -= 1;
  if (day === 0) {
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
    day = daysInMonth(year, month);
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * The periods oldest first, with a "gap" entry wherever ANEEL published no tariff: COPEL-DIS has
 * none from 2012-06-24 to 2013-01-23. A gap is shown, never filled in.
 */
export function historyWithGaps(periods: readonly TariffPeriod[]): HistoryEntry[] {
  const entries: HistoryEntry[] = [];
  let previous: TariffPeriod | null = null;
  for (const period of [...periods].sort((a, b) => a.start.localeCompare(b.start))) {
    const contiguous = previous !== null && nextDay(previous.end) === period.start;
    if (previous !== null && !contiguous) {
      entries.push({ kind: "gap", start: nextDay(previous.end), end: previousDay(period.start) });
    }
    const kwh = kwhPrice(period);
    entries.push({
      kind: "period",
      start: period.start,
      end: period.end,
      kwh,
      tusdKwh: round5(period.tusdMwh / 1000),
      teKwh: round5(period.teMwh / 1000),
      resolution: period.resolution,
      changePct: contiguous && previous ? pctChange(kwh, kwhPrice(previous)) : null,
    });
    previous = period;
  }
  return entries;
}

export interface BillRow {
  kwh: number;
  /** R$, before taxes, to the centavo. */
  cost: number;
}

export const BILL_LEVELS = [50, 100, 150, 200, 250, 300, 400, 500] as const;

/** The bill for each monthly consumption in `levels`, at `pricePerKwh`, before taxes. */
export function billTable(pricePerKwh: number, levels: readonly number[] = BILL_LEVELS): BillRow[] {
  return levels.map((kwh) => ({ kwh, cost: Math.round(kwh * pricePerKwh * 100) / 100 }));
}

/** A period shorter than this is a revision outside the yearly cycle (e.g. 2015-03-02). */
const OFF_CYCLE_DAYS = 300;

function daysBetween(start: string, end: string): number {
  let days = 0;
  for (let day = start; day <= end && days < 400; day = nextDay(day)) days += 1;
  return days;
}

export interface DistributorFacts {
  agent: string;
  uf: string | null;
  /**
   * null while a tariff is in force. Otherwise the last day of the one that ended, and every other
   * fact is as of that day.
   */
  endedOn: string | null;
  rank: number;
  count: number;
  nationalMedianKwh: number;
  nationalMedianChangePct: number;
  /** The tariff in force, or the last one when `endedOn` is set. */
  current: Extract<HistoryEntry, { kind: "period" }>;
  first: Extract<HistoryEntry, { kind: "period" }>;
  changePct: number | null;
  sinceFirstPct: number;
  biggestRise: Extract<HistoryEntry, { kind: "period" }> | null;
  biggestDrop: Extract<HistoryEntry, { kind: "period" }> | null;
  reductions: number;
  gaps: number;
  offCycle: number;
  /** The distributors either side in the national ranking. */
  above: RankedDistributor | null;
  below: RankedDistributor | null;
  /** Position among the distributors of the same state, most expensive first. */
  stateRank: number;
  stateCount: number;
}

/** `date` when a tariff covers it, otherwise the last day before it that one did. */
function lastDayWithTariff(periods: readonly TariffPeriod[], date: string): string | null {
  if (periodOn(periods, date)) return date;
  return periods.reduce<string | null>(
    (last, { end }) => (end < date && (last === null || end > last) ? end : last),
    null,
  );
}

/**
 * Everything the distributor's page says in words, read off its own history and its place among
 * `distributors`. The page's sentences branch on these facts, so two distributors only read alike
 * when their numbers tell the same story.
 */
export function distributorFacts(
  distributor: DistributorTariffs,
  distributors: readonly DistributorTariffs[],
  referenceDate: string,
): DistributorFacts {
  const date = lastDayWithTariff(distributor.periods, referenceDate);
  if (date === null) throw new Error(`${distributor.agent} has no tariff up to ${referenceDate}.`);
  const ranked = rankByTariff(distributors, date);
  const position = ranked.findIndex((row) => row.agent === distributor.agent);
  if (position === -1) throw new Error(`${distributor.agent} is not among the distributors.`);
  const own = ranked[position];
  const periods = historyWithGaps(distributor.periods).filter(
    (entry): entry is Extract<HistoryEntry, { kind: "period" }> => entry.kind === "period",
  );
  const current = periods.find((period) => period.start <= date && period.end >= date);
  if (!current) throw new Error(`${distributor.agent} has no period covering ${date}.`);
  const changes = periods.filter((period) => period.changePct !== null);
  const byChange = [...changes].sort((a, b) => (b.changePct ?? 0) - (a.changePct ?? 0));
  const state = ranked.filter((row) => row.uf !== null && row.uf === distributor.uf);
  const nationalChanges = ranked.flatMap((row) => (row.changePct === null ? [] : [row.changePct]));

  return {
    agent: distributor.agent,
    uf: distributor.uf,
    endedOn: date === referenceDate ? null : date,
    rank: own.rank,
    count: ranked.length,
    nationalMedianKwh: round5(median(ranked.map((row) => row.kwh))),
    nationalMedianChangePct: Math.round(median(nationalChanges) * 10) / 10,
    current,
    first: periods[0],
    changePct: own.changePct,
    sinceFirstPct: pctChange(current.kwh, periods[0].kwh),
    biggestRise: byChange.length > 0 && (byChange[0].changePct ?? 0) > 0 ? byChange[0] : null,
    biggestDrop:
      byChange.length > 0 && (byChange[byChange.length - 1].changePct ?? 0) < 0
        ? byChange[byChange.length - 1]
        : null,
    reductions: changes.filter((period) => (period.changePct ?? 0) < 0).length,
    gaps: historyWithGaps(distributor.periods).filter((entry) => entry.kind === "gap").length,
    offCycle: periods.filter(
      (period) => period !== current && daysBetween(period.start, period.end) < OFF_CYCLE_DAYS,
    ).length,
    above: position > 0 ? ranked[position - 1] : null,
    below: position < ranked.length - 1 ? ranked[position + 1] : null,
    stateRank: state.findIndex((row) => row.agent === distributor.agent) + 1,
    stateCount: state.length,
  };
}

/** How many of a distributor's latest changes its usual month is read from. */
const RECENT_CHANGES = 5;

export interface UsualMonth {
  /** 1 to 12. */
  month: number;
  /** How many of the latest `of` changes took effect in it. */
  times: number;
  of: number;
}

/**
 * The month most of a distributor's latest changes took effect in: its contract fixes the date of
 * the yearly adjustment. null when no month holds a majority of them.
 */
export function usualMonth(periods: readonly Pick<TariffPeriod, "start">[]): UsualMonth | null {
  // The first period is where the series starts, not a change.
  const months = periods
    .slice(1)
    .slice(-RECENT_CHANGES)
    .map((period) => Number(period.start.slice(5, 7)));
  const month = months.find((candidate) => {
    const times = months.filter((other) => other === candidate).length;
    return times > months.length / 2;
  });
  if (month === undefined) return null;
  return { month, times: months.filter((other) => other === month).length, of: months.length };
}

/** The same calendar day `years` earlier, for comparing two rankings. */
export function yearsBefore(date: string, years: number): string {
  let before = date;
  for (let step = 0; step < years; step += 1) before = yearBefore(before);
  return before;
}

/** The part of the tariff that pays for the network (TUSD), in percent with one decimal. */
export function distributionSharePct(period: Pick<TariffPeriod, "tusdMwh" | "teMwh">): number {
  return Math.round((period.tusdMwh / (period.tusdMwh + period.teMwh)) * 1000) / 10;
}

/** What a distributor page's <head> states: small enough to sit outside the code-split chunk. */
export interface DistributorHeadSummary {
  agent: string;
  uf: string | null;
  /** As in `DistributorFacts`. */
  endedOn: string | null;
  kwh: number;
  rank: number;
  count: number;
  changePct: number | null;
  since: string;
  resolution: string | null;
  firstStart: string;
  sinceFirstPct: number;
}

export function headSummary(facts: DistributorFacts): DistributorHeadSummary {
  return {
    agent: facts.agent,
    uf: facts.uf,
    endedOn: facts.endedOn,
    kwh: facts.current.kwh,
    rank: facts.rank,
    count: facts.count,
    changePct: facts.changePct,
    since: facts.current.start,
    resolution: facts.current.resolution,
    firstStart: facts.first.start,
    sinceFirstPct: facts.sinceFirstPct,
  };
}
