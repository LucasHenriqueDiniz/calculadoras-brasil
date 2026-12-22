import { describe, expect, it } from "vitest";
import fixture from "../fixtures/aneel-b1-history-2026-11-14.json";
import {
  billTable,
  distributionSharePct,
  distributorFacts,
  groupByDistributor,
  historyWithGaps,
  previousDay,
  kwhPrice,
  median,
  mergeRepeatedPeriods,
  nextDay,
  periodOn,
  rankByTariff,
  shortResolution,
  trimOverlaps,
  usualMonth,
  yearBefore,
  yearsBefore,
  type DistributorTariffs,
  type RawTariffRow,
} from "../../src/lib/calculators/energy-tariffs";

/**
 * The fixture is ANEEL's own rows, recorded from the datastore on 2026-11-14 for five
 * distributors and the predecessors two of them absorbed. The expected numbers below were read
 * off those rows by hand (and match the AI Overview's "R$ 0,768" for Copel that day), not
 * computed by the module under test.
 */
const parse = (value: string) => Number(value.replace(/\./g, "").replace(",", "."));
const rows: RawTariffRow[] = fixture.records.map((record) => ({
  agent: record.SigAgente,
  cnpj: String(record.NumCNPJDistribuidora).padStart(14, "0"),
  start: record.DatInicioVigencia,
  end: record.DatFimVigencia,
  tusdMwh: parse(record.VlrTUSD),
  teMwh: parse(record.VlrTE),
  resolution: shortResolution(record.DscREH),
}));

const TODAY = "2026-11-14";
const grouped = groupByDistributor(rows, TODAY);
const withState = (agent: string): DistributorTariffs => {
  const found = grouped.find((distributor) => distributor.agent === agent);
  if (!found) throw new Error(`${agent} is not in force on ${TODAY}`);
  return { ...found, uf: null, stateSource: null, city: null };
};

describe("groupByDistributor", () => {
  it("keeps only the five distributors in force, not the predecessors they absorbed", () => {
    expect(grouped.map((d) => d.agent)).toEqual([
      "CEMIG-D",
      "COPEL-DIS",
      "CPFL Santa Cruz",
      "ELETROPAULO",
      "RGE",
    ]);
  });

  it("merges COPEL-DIS's 2025 cycle, which ANEEL split in two at 2026-01-01", () => {
    const copel = withState("COPEL-DIS");
    expect(rows.filter((row) => row.agent === "COPEL-DIS")).toHaveLength(19);
    expect(copel.periods).toHaveLength(18);
    expect(copel.periods.find((p) => p.resolution === "3.472/2025")).toEqual({
      start: "2025-06-24",
      end: "2026-06-23",
      tusdMwh: 366.67,
      teMwh: 275.75,
      resolution: "3.472/2025",
    });
  });

  it("keeps a lapsed distributor only when asked to, with its whole history", () => {
    // COPEL-DIS's tariff ends on 2027-06-23, before the other four have a new one either.
    const agents = (keep?: string[]) =>
      groupByDistributor(rows, "2027-06-24", keep).map((d) => d.agent);
    expect(agents()).not.toContain("COPEL-DIS");
    expect(agents(["COPEL-DIS"])).toEqual([...agents(), "COPEL-DIS"].sort());
    expect(
      groupByDistributor(rows, "2027-06-24", ["COPEL-DIS"]).find((d) => d.agent === "COPEL-DIS"),
    ).toEqual(grouped.find((d) => d.agent === "COPEL-DIS"));
  });

  it("does not repeat a distributor in force it was asked to keep", () => {
    expect(groupByDistributor(rows, TODAY, ["COPEL-DIS", "RGE"])).toEqual(grouped);
  });

  it("does not keep the old name of a distributor ANEEL renamed", () => {
    const renamed = rows.map((row) =>
      row.agent === "COPEL-DIS" && row.end >= TODAY ? { ...row, agent: "Copel Nova" } : row,
    );
    const agents = groupByDistributor(renamed, TODAY, ["COPEL-DIS"]).map((d) => d.agent);
    expect(agents).toContain("Copel Nova");
    expect(agents).not.toContain("COPEL-DIS");
  });

  it("keeps COPEL-DIS's series from 2010 to the period in force", () => {
    const { periods } = withState("COPEL-DIS");
    expect(periods[0]).toMatchObject({ start: "2010-06-24", tusdMwh: 188.98, teMwh: 111.02 });
    expect(kwhPrice(periods[0])).toBe(0.3);
    expect(periods[periods.length - 1]).toMatchObject({
      start: "2026-06-24",
      end: "2027-06-23",
      resolution: "3.592/2026",
    });
    expect(kwhPrice(periods[periods.length - 1])).toBe(0.76802);
  });

  it("keys a history by CNPJ and name, so a merger does not splice two areas together", () => {
    // ANEEL's "CPFL SANTA CRUZ" before 2018 had another CNPJ; the one in force uses CPFL
    // Jaguari's. The page shows the current entity's own rows only.
    const santaCruz = withState("CPFL Santa Cruz");
    expect(santaCruz.cnpj).toBe("53859112000169");
    expect(santaCruz.periods.length).toBeLessThanOrEqual(10);
    expect(santaCruz.periods.every((p) => p.start >= "2018-01-01")).toBe(true);
  });
});

describe("periodOn", () => {
  it("returns null in a year ANEEL has no row for, rather than guessing", () => {
    const { periods } = withState("COPEL-DIS");
    expect(periodOn(periods, "2012-08-01")).toBeNull();
    expect(periodOn(periods, "2016-12-01")).toBeNull();
    expect(periodOn(periods, "2013-02-01")?.resolution).toBe("1.431/2013");
  });
});

describe("rankByTariff", () => {
  const ranked = rankByTariff(["CEMIG-D", "COPEL-DIS", "ELETROPAULO"].map(withState), TODAY);

  it("orders the most expensive first, as ANEEL's ranking does", () => {
    expect(ranked.map((row) => [row.rank, row.agent, row.kwh])).toEqual([
      [1, "CEMIG-D", 0.90329],
      [2, "ELETROPAULO", 0.78938],
      [3, "COPEL-DIS", 0.76802],
    ]);
  });

  it("measures the change against the tariff in force on the same day a year before", () => {
    const byAgent = Object.fromEntries(ranked.map((row) => [row.agent, row]));
    expect(byAgent["COPEL-DIS"]).toMatchObject({ kwhYearBefore: 0.64242, changePct: 19.6 });
    expect(byAgent["ELETROPAULO"]).toMatchObject({ kwhYearBefore: 0.72518, changePct: 8.9 });
    expect(byAgent["CEMIG-D"]).toMatchObject({ kwhYearBefore: 0.85858, changePct: 5.2 });
  });

  it("leaves the change empty when no period covers the earlier date", () => {
    const copel = withState("COPEL-DIS");
    // 2013-08-01 is in force; 2012-08-01, a year before, falls in ANEEL's gap.
    const [row] = rankByTariff([copel], "2013-08-01");
    expect(row).toMatchObject({ kwhYearBefore: null, changePct: null });
  });
});

describe("trimOverlaps", () => {
  // The rows below are ANEEL's own, read on 2026-12-22.
  it("ends a tariff the day before its successor starts", () => {
    const old = {
      start: "2026-08-26",
      end: "2026-12-12",
      tusdMwh: 715.85,
      teMwh: 113.86,
      resolution: "3.318/2026",
    };
    const current = {
      start: "2026-12-12",
      end: "2027-12-11",
      tusdMwh: 642.02,
      teMwh: 248.61,
      resolution: "3.622/2026",
    };
    const eac = trimOverlaps([current, old]);

    expect(eac).toEqual([{ ...old, end: "2026-12-11" }, current]);
    expect(periodOn(eac, "2026-12-12")).toEqual(current);
  });

  it("keeps the later of two resolutions for the same dates", () => {
    const dates = { start: "2021-11-30", end: "2021-12-16" };
    const first = { ...dates, tusdMwh: 432.18, teMwh: 108.61, resolution: "2.979/2021" };
    const second = { ...dates, tusdMwh: 362.45, teMwh: 142.8, resolution: "3.001/2021" };

    expect(trimOverlaps([second, first])).toEqual([second]);
  });

  it("resumes a tariff after a shorter one that ran inside it", () => {
    const year = { tusdMwh: 1, teMwh: 1, resolution: "1/2020" };
    const may = {
      start: "2020-05-01",
      end: "2020-05-31",
      tusdMwh: 2,
      teMwh: 1,
      resolution: "2/2020",
    };

    expect(trimOverlaps([{ start: "2020-01-01", end: "2020-12-31", ...year }, may])).toEqual([
      { start: "2020-01-01", end: "2020-04-30", ...year },
      may,
      { start: "2020-06-01", end: "2020-12-31", ...year },
    ]);
  });
});

describe("mergeRepeatedPeriods", () => {
  it("does not merge equal values that are not contiguous", () => {
    const a = {
      start: "2020-01-01",
      end: "2020-12-31",
      tusdMwh: 1,
      teMwh: 1,
      resolution: "1/2020",
    };
    const b = { ...a, start: "2021-02-01", end: "2021-12-31" };
    expect(mergeRepeatedPeriods([b, a])).toHaveLength(2);
  });
});

describe("dates and labels", () => {
  it("walks the calendar without a Date object", () => {
    expect(nextDay("2025-12-31")).toBe("2026-01-01");
    expect(nextDay("2028-02-28")).toBe("2028-02-29");
    expect(nextDay("2027-02-28")).toBe("2027-03-01");
    expect(yearBefore("2028-02-29")).toBe("2027-02-28");
    expect(yearBefore(TODAY)).toBe("2025-11-14");
  });

  it("shortens ANEEL's resolution text to number and year", () => {
    expect(shortResolution("RESOLUÇÃO HOMOLOGATÓRIA Nº 3.592, DE 23 DE JUNHO DE 2026")).toBe(
      "3.592/2026",
    );
    expect(shortResolution(null)).toBeNull();
  });

  it("takes the middle value, or the mean of the two middle ones", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });
});

describe("historyWithGaps", () => {
  const history = historyWithGaps(withState("COPEL-DIS").periods);

  it("shows COPEL-DIS's 18 periods and the two stretches ANEEL left blank, in order", () => {
    expect(history.filter((entry) => entry.kind === "period")).toHaveLength(18);
    expect(history.filter((entry) => entry.kind === "gap")).toEqual([
      { kind: "gap", start: "2012-06-24", end: "2013-01-23" },
      { kind: "gap", start: "2016-06-24", end: "2017-03-31" },
    ]);
  });

  it("measures each period against the one right before, and not across a gap", () => {
    const byStart = Object.fromEntries(
      history.flatMap((entry) => (entry.kind === "period" ? [[entry.start, entry]] : [])),
    );
    // 309,26 R$/MWh after 300,00: +3.1%.
    expect(byStart["2011-06-24"]).toMatchObject({ kwh: 0.30926, changePct: 3.1 });
    // Right after the 2012 gap: nothing to compare with.
    expect(byStart["2013-01-24"]).toMatchObject({ changePct: null });
    expect(byStart["2010-06-24"]).toMatchObject({ changePct: null });
  });
});

describe("billTable", () => {
  it("prices common consumptions at COPEL-DIS's tariff, to the centavo", () => {
    // 200 kWh at R$ 0,76802 is R$ 153,60: the figure Google's AI Overview printed on 2026-11-14.
    expect(billTable(0.76802)).toEqual([
      { kwh: 50, cost: 38.4 },
      { kwh: 100, cost: 76.8 },
      { kwh: 150, cost: 115.2 },
      { kwh: 200, cost: 153.6 },
      { kwh: 250, cost: 192.01 },
      { kwh: 300, cost: 230.41 },
      { kwh: 400, cost: 307.21 },
      { kwh: 500, cost: 384.01 },
    ]);
  });
});

describe("distributorFacts", () => {
  const distributors = ["CEMIG-D", "COPEL-DIS", "ELETROPAULO"].map(withState);
  const copel = distributorFacts(distributors[1], distributors, TODAY);

  it("reads COPEL-DIS's story off its own rows", () => {
    expect(copel).toMatchObject({
      endedOn: null,
      rank: 3,
      count: 3,
      changePct: 19.6,
      sinceFirstPct: 156,
      reductions: 2,
      gaps: 2,
      offCycle: 4,
    });
    expect(copel.biggestRise).toMatchObject({ start: "2015-03-02", changePct: 31.9 });
    expect(copel.biggestDrop).toMatchObject({ start: "2020-06-24", changePct: -0.9 });
    expect(copel.above?.agent).toBe("ELETROPAULO");
    expect(copel.below).toBeNull();
  });

  it("tells a distributor between two tariffs as of the last day it had one", () => {
    // COPEL-DIS's tariff of 2026-06-24 ends on 2027-06-23.
    expect(distributorFacts(distributors[1], distributors, "2027-06-23").endedOn).toBeNull();
    expect(distributorFacts(distributors[1], distributors, "2027-07-10")).toMatchObject({
      endedOn: "2027-06-23",
      current: { kwh: copel.current.kwh, start: "2026-06-24", end: "2027-06-23" },
      sinceFirstPct: 156,
    });
  });

  it("has nothing to tell before the first tariff", () => {
    expect(() => distributorFacts(distributors[1], distributors, "2009-01-01")).toThrow(
      "COPEL-DIS has no tariff up to 2009-01-01.",
    );
  });
});

describe("usualMonth", () => {
  const starting = (...starts: string[]) => starts.map((start) => ({ start }));

  it("finds the month of the yearly adjustment despite a revision outside it", () => {
    // Enel Ceará: April every year, and an extraordinary revision in August 2026.
    const periods = starting(
      "2022-04-22",
      "2023-04-22",
      "2024-04-22",
      "2025-04-22",
      "2026-04-22",
      "2026-08-26",
    );
    expect(usualMonth(periods)).toEqual({ month: 4, times: 4, of: 5 });
  });

  it("reads only the latest changes, so a date the contract moved is the new one", () => {
    const periods = starting(
      "2018-11-07",
      "2019-11-07",
      "2020-11-07",
      "2022-03-15",
      "2023-03-15",
      "2024-03-15",
      "2025-03-15",
      "2026-03-15",
    );
    expect(usualMonth(periods)).toEqual({ month: 3, times: 5, of: 5 });
  });

  it("names no month when none holds a majority, or when nothing has changed yet", () => {
    expect(usualMonth(starting("2023-01-01", "2024-02-01", "2025-03-01"))).toBeNull();
    expect(usualMonth(starting("2026-07-01"))).toBeNull();
  });
});

describe("distributionSharePct", () => {
  it("is the network's part of the tariff", () => {
    expect(distributionSharePct({ tusdMwh: 600, teMwh: 400 })).toBe(60);
    expect(distributionSharePct({ tusdMwh: 157.17, teMwh: 147.08 })).toBe(51.7);
  });
});

describe("yearsBefore", () => {
  it("keeps the calendar day, and 28 February for a leap day", () => {
    expect(yearsBefore("2026-12-22", 5)).toBe("2021-12-22");
    expect(yearsBefore("2028-02-29", 5)).toBe("2023-02-28");
  });
});

describe("previousDay", () => {
  it("walks back across months, years and leap days", () => {
    expect(previousDay("2026-01-01")).toBe("2025-12-31");
    expect(previousDay("2028-03-01")).toBe("2028-02-29");
    expect(previousDay("2013-01-24")).toBe("2013-01-23");
  });
});
