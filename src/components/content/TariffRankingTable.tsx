import { Link } from "@tanstack/react-router";
import { ANEEL_TARIFF_SNAPSHOT } from "@/data/aneel-tariff-snapshot";
import { distributorPageByAgent } from "@/data/distributor-pages";
import { distributorName, DISTRIBUTOR_NAMES } from "@/data/distributor-names";
import { rankByTariff } from "@/lib/calculators/energy-tariffs";
import { formatLongDate, formatNumber, formatShortDate } from "@/lib/format";
import { ScrollRegion } from "@/components/layout/ScrollRegion";

/**
 * Every distributor in force, most expensive first. The only importer of the full ANEEL snapshot
 * (1,670 periods), so the history loads with /tarifa-de-energia and with nothing else.
 *
 * `data-agent` and `data-cell` are read by scripts/verify-aneel-pages.mjs, which compares what this
 * renders with ANEEL's live data.
 */
const DATE = ANEEL_TARIFF_SNAPSHOT.referenceDate;
const RANKED = rankByTariff(ANEEL_TARIFF_SNAPSHOT.distributors, DATE);

const kwh = (value: number) => `R$ ${formatNumber(value, 5)}`;
const pct = (value: number) => `${value > 0 ? "+" : ""}${formatNumber(value, 1)}%`;

export function TariffRankingTable() {
  return (
    <ScrollRegion labelledBy="tariff-ranking-table-caption">
      <table>
        <caption id="tariff-ranking-table-caption" className="sr-only">
          Tarifa residencial B1 de cada distribuidora em {formatLongDate(DATE)}, sem impostos, e a
          variação em 12 meses
        </caption>
        <thead>
          <tr>
            <th scope="col" className="text-right">
              #
            </th>
            <th scope="col">Distribuidora</th>
            <th scope="col">UF</th>
            <th scope="col" className="text-right">
              R$/kWh
            </th>
            <th scope="col" className="text-right">
              12 meses
            </th>
            <th scope="col">Em vigor desde</th>
          </tr>
        </thead>
        <tbody>
          {RANKED.map((row) => (
            <tr key={row.agent} data-agent={row.agent}>
              <td className="text-right">{row.rank}</td>
              <th scope="row">
                {distributorPageByAgent(row.agent) ? (
                  <Link
                    to="/tarifa-de-energia/$slug"
                    params={{ slug: distributorPageByAgent(row.agent)?.slug ?? "" }}
                  >
                    {distributorName(row.agent)}
                  </Link>
                ) : (
                  distributorName(row.agent)
                )}
                {DISTRIBUTOR_NAMES[row.agent] ? (
                  <span className="cell-note">{row.agent}</span>
                ) : row.city ? (
                  <span className="cell-note">{row.city}</span>
                ) : null}
              </th>
              <td>{row.uf ?? "—"}</td>
              <td className="text-right" data-cell="kwh">
                {kwh(row.kwh)}
              </td>
              <td className="text-right" data-cell="change">
                {row.changePct === null ? "—" : pct(row.changePct)}
              </td>
              <td>
                {formatShortDate(row.since)}
                {row.resolution ? <span className="cell-note">REH {row.resolution}</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
