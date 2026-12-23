import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Prose } from "@/components/layout/PageShell";
import { ScrollRegion } from "@/components/layout/ScrollRegion";
import { NumberInput } from "@/components/calculator/fields";
import { ANEEL_TARIFF_SUMMARY } from "@/data/aneel-tariff-summary";
import {
  EXAMPLE_TARIFF,
  KWH_PRICE_LEVELS,
  kwhToReais,
  kwhToReaisTable,
} from "@/lib/calculators/electricityBill";
import { formatBRL, formatLongDate } from "@/lib/format";
import { kwh } from "./typicalUse";

const MEDIAN_TARIFF = ANEEL_TARIFF_SUMMARY.medianKwh;
const MEDIAN_DATE = formatLongDate(ANEEL_TARIFF_SUMMARY.referenceDate);
const DEFAULT_KWH = 100;

const PRICE_ROWS = kwhToReaisTable(KWH_PRICE_LEVELS, [MEDIAN_TARIFF, EXAMPLE_TARIFF]);

interface KwhPriceSectionProps {
  /** The tariff in the calculator's form, so the converter and the form never disagree. */
  tariff: number;
}

export function KwhPriceSection({ tariff }: KwhPriceSectionProps) {
  const [consumption, setConsumption] = useState(DEFAULT_KWH);

  return (
    <Prose>
      <h2>Quanto custa o kWh em reais</h2>
      <p>
        Para passar kWh para reais, multiplique o consumo pela tarifa: {kwh(DEFAULT_KWH)} a{" "}
        {formatBRL(EXAMPLE_TARIFF)} por kWh custam{" "}
        {formatBRL(kwhToReais(DEFAULT_KWH, EXAMPLE_TARIFF))}.
      </p>
      <div className="not-prose grid gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:grid-cols-2 sm:items-end">
        <NumberInput
          label="Consumo"
          suffix="kWh"
          decimals={1}
          value={consumption}
          onChange={setConsumption}
          hint={`Conta com a tarifa do formulário acima, ${formatBRL(tariff)} por kWh.`}
        />
        <output className="block sm:pb-7">
          <span className="block text-sm text-muted-foreground">{kwh(consumption)} custam</span>
          <span className="block text-2xl font-semibold tabular-nums text-foreground">
            {formatBRL(kwhToReais(consumption, tariff))}
          </span>
        </output>
      </div>
      <ScrollRegion
        labelledBy="kwh-price-table-caption"
        className="not-prose mt-6 rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]"
      >
        <table className="w-full text-sm">
          <caption id="kwh-price-table-caption" className="sr-only">
            Quanto custam de {kwh(KWH_PRICE_LEVELS[0])} a {kwh(KWH_PRICE_LEVELS.at(-1)!)} em reais
          </caption>
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2.5">
                Consumo
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                A {formatBRL(MEDIAN_TARIFF)}, sem impostos
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                A {formatBRL(EXAMPLE_TARIFF)}, com impostos
              </th>
            </tr>
          </thead>
          <tbody>
            {PRICE_ROWS.map((row) => (
              <tr key={row.kwh} className="border-t border-border/70">
                <th scope="row" className="px-3 py-2 text-left font-medium text-foreground">
                  {kwh(row.kwh)}
                </th>
                {row.costs.map((cost, i) => (
                  <td key={i} className="px-3 py-2 text-right tabular-nums">
                    {formatBRL(cost)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <p>
        {formatBRL(MEDIAN_TARIFF)} é a tarifa residencial do meio entre as{" "}
        {ANEEL_TARIFF_SUMMARY.count} distribuidoras do país, segundo a ANEEL em {MEDIAN_DATE}, antes
        de ICMS, PIS e Cofins. {formatBRL(EXAMPLE_TARIFF)} é a tarifa de exemplo desta página, com
        impostos. Para o valor da sua casa, veja o{" "}
        <Link to="/tarifa-de-energia">preço do kWh da sua distribuidora</Link> ou divida o total da
        última conta pelo consumo em kWh.
      </p>
    </Prose>
  );
}
