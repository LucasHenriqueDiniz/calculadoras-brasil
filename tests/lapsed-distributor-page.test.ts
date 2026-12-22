import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { DISTRIBUTOR_PAGES } from "../src/data/distributor-pages";
import {
  distributorFacts,
  groupByDistributor,
  headSummary,
  rankByTariff,
  type DistributorHeadSummary,
  type TariffSnapshot,
} from "../src/lib/calculators/energy-tariffs";

// The links need a router around them, and what the page says does not.
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-router")>()),
  Link: ({ children }: { children?: ReactNode }) => createElement("a", null, children),
}));

const REFERENCE_DATE = "2026-12-22";
const LAST_DAY = "2026-12-20";
const cemig = DISTRIBUTOR_PAGES[0];

/** The published snapshot as if Cemig's tariff had ended two days before, with none after it. */
async function lapsedSnapshot(): Promise<TariffSnapshot> {
  const { ANEEL_TARIFF_SNAPSHOT: published } = await vi.importActual<
    typeof import("../src/data/aneel-tariff-snapshot")
  >("../src/data/aneel-tariff-snapshot");
  const rows = published.distributors.flatMap(({ agent, cnpj, periods }) =>
    periods
      .filter((period) => agent !== cemig.agent || period.start <= LAST_DAY)
      .map((period) => ({
        agent,
        cnpj,
        ...period,
        end: agent === cemig.agent && period.end > LAST_DAY ? LAST_DAY : period.end,
      })),
  );
  const states = new Map(published.distributors.map((d) => [d.agent, d]));
  return {
    ...published,
    referenceDate: REFERENCE_DATE,
    distributors: groupByDistributor(
      rows,
      REFERENCE_DATE,
      DISTRIBUTOR_PAGES.map((page) => page.agent),
    ).map((d) => {
      const { uf = null, stateSource = null, city = null } = states.get(d.agent) ?? {};
      return { ...d, uf, stateSource, city };
    }),
  };
}

vi.mock("@/data/aneel-tariff-snapshot", async () => ({
  ANEEL_TARIFF_SNAPSHOT: await lapsedSnapshot(),
}));

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("a distributor with a page between two tariffs", () => {
  let snapshot: TariffSnapshot;
  let summaries: Record<string, DistributorHeadSummary>;

  beforeAll(async () => {
    snapshot = await lapsedSnapshot();
    summaries = Object.fromEntries(
      DISTRIBUTOR_PAGES.map((page) => {
        const distributor = snapshot.distributors.find((d) => d.agent === page.agent);
        if (!distributor) throw new Error(`${page.agent} is not in the snapshot`);
        return [
          page.slug,
          headSummary(distributorFacts(distributor, snapshot.distributors, REFERENCE_DATE)),
        ];
      }),
    );
  });

  it("leaves the ranking, and every other page keeps the tariff in force", () => {
    const ranked = rankByTariff(snapshot.distributors, REFERENCE_DATE);
    expect(ranked).toHaveLength(snapshot.distributors.length - 1);
    expect(ranked.some((row) => row.agent === cemig.agent)).toBe(false);
    const { [cemig.slug]: own, ...others } = summaries;
    expect(own).toMatchObject({ endedOn: LAST_DAY, kwh: 0.90329, since: "2026-05-28" });
    expect(Object.values(others).map((summary) => summary.endedOn)).toEqual(Array(9).fill(null));
  });

  it("opens a page that says until when the last tariff was valid", async () => {
    const { DistributorTariffPage } =
      await import("../src/components/content/DistributorTariffPage");
    const html = renderToStaticMarkup(
      createElement(DistributorTariffPage, { page: cemig, faq: [] }),
    );
    const page = text(html);
    expect(page).toContain("A última tarifa da Cemig valeu até 20/12/2026");
    expect(page).toContain("a última tarifa residencial convencional da Cemig era de R$ 0,90329");
    expect(html).toContain(`data-ended-on="${LAST_DAY}"`);
    expect(html).not.toContain("data-rank");
    expect(page).not.toMatch(/ª mais cara|Logo acima/);
  });

  it("keeps the notice off the other pages", async () => {
    const { DistributorTariffPage } =
      await import("../src/components/content/DistributorTariffPage");
    const html = renderToStaticMarkup(
      createElement(DistributorTariffPage, { page: DISTRIBUTOR_PAGES[1], faq: [] }),
    );
    expect(text(html)).not.toContain("última tarifa");
    expect(html).toContain("data-rank");
    expect(html).not.toContain("data-ended-on");
  });

  it("leaves the lapsed distributor out of the ranking the other pages look back on", async () => {
    const { DistributorTariffPage } =
      await import("../src/components/content/DistributorTariffPage");
    const copel = DISTRIBUTOR_PAGES.find((page) => page.slug === "copel")!;
    const html = renderToStaticMarkup(
      createElement(DistributorTariffPage, { page: copel, faq: [] }),
    );
    const before = rankByTariff(
      snapshot.distributors.filter((d) => d.agent !== cemig.agent),
      "2021-12-22",
    );
    const rank = before.find((row) => row.agent === copel.agent)?.rank;
    expect(text(html)).toContain(
      `Há cinco anos era a ${rank}ª mais cara entre as ${before.length} desta lista`,
    );
  });

  it("does not present the ended tariff as current in the head", async () => {
    const { Route } = await import("../src/routes/tarifa-de-energia_.$slug");
    const head = JSON.stringify(
      await Route.options.head?.({
        loaderData: { page: cemig, summary: summaries[cemig.slug] },
      } as never),
    );
    expect(head).toContain("R$ 0,90329/kWh até 20/12/2026");
    expect(head).toContain("valeu até 20/12/2026");
    expect(head).not.toMatch(/em vigor desde|Cemig \(MG\) é R\$|a posição entre/);
  });
});
