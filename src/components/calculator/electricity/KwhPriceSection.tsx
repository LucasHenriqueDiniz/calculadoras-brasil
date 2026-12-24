import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Prose } from "@/components/layout/Prose";
import { ScrollRegion } from "@/components/layout/ScrollRegion";
import { NumberInput } from "@/components/calculator/fields";
import { KeypadProvider } from "@/components/calculator/keypad/Keypad";
import { LcdValue } from "@/components/calculator/ResultDisplay";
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
const CONVERTED_ID = "consumo-em-reais";

/** A tariff with the decimals it has, up to ANEEL's five: at R$ 0,80 the rows would not add up. */
const perKwh = (value: number) =>
  `R$ ${value.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 5 })}`;

const PRICE_ROWS = kwhToReaisTable(KWH_PRICE_LEVELS, [MEDIAN_TARIFF, EXAMPLE_TARIFF]);

interface KwhPriceSectionProps {
  /** The tariff in the calculator's form, so the converter and the form never disagree. */
  tariff: number;
  /** The form's tariff came from ANEEL, which publishes it before ICMS, PIS and Cofins. */
  isBeforeTaxes: boolean;
}

export function KwhPriceSection({ tariff, isBeforeTaxes }: KwhPriceSectionProps) {
  const [consumption, setConsumption] = useState(DEFAULT_KWH);

  return (
    <Prose>
      <h2>Quanto custa o kWh em reais</h2>
      <p>
        Para passar kWh para reais, multiplique o consumo pela tarifa: {kwh(DEFAULT_KWH)} a{" "}
        {perKwh(EXAMPLE_TARIFF)} por kWh custam {formatBRL(kwhToReais(DEFAULT_KWH, EXAMPLE_TARIFF))}
        .
      </p>
      <KeypadProvider resultId={CONVERTED_ID}>
        <div className="wide helper items-end sm:grid-cols-2">
          <NumberInput
            label="Consumo"
            suffix="kWh"
            step={0.1}
            value={consumption}
            onChange={setConsumption}
            hint={`Conta com a tarifa do formulário acima, ${perKwh(tariff)} por kWh${isBeforeTaxes ? ", sem impostos" : ""}.`}
          />
          <output id={CONVERTED_ID} className="lcd scroll-mt-4 [--lcd-size:2rem]">
            <span className="lcd-soft">
              {kwh(consumption)} custam{isBeforeTaxes ? ", sem impostos" : ""}
            </span>
            <LcdValue value={formatBRL(kwhToReais(consumption, tariff))} />
          </output>
        </div>
      </KeypadProvider>
      <ScrollRegion labelledBy="kwh-price-table-caption">
        <table>
          <caption id="kwh-price-table-caption" className="sr-only">
            Quanto custam de {kwh(KWH_PRICE_LEVELS[0])} a {kwh(KWH_PRICE_LEVELS.at(-1)!)} em reais
          </caption>
          <thead>
            <tr>
              <th scope="col">Consumo</th>
              <th scope="col" className="text-right">
                A {perKwh(MEDIAN_TARIFF)}, sem impostos
              </th>
              <th scope="col" className="text-right">
                A {perKwh(EXAMPLE_TARIFF)}, com impostos
              </th>
            </tr>
          </thead>
          <tbody>
            {PRICE_ROWS.map((row) => (
              <tr key={row.kwh}>
                <th scope="row" className="whitespace-nowrap">
                  {kwh(row.kwh)}
                </th>
                {row.costs.map((cost, i) => (
                  <td key={i} className="text-right">
                    {formatBRL(cost)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <p>
        {perKwh(MEDIAN_TARIFF)} é a tarifa residencial do meio entre as {ANEEL_TARIFF_SUMMARY.count}{" "}
        distribuidoras do país, segundo a ANEEL em {MEDIAN_DATE}, antes de ICMS, PIS e Cofins.{" "}
        {perKwh(EXAMPLE_TARIFF)} é a tarifa de exemplo desta página, com impostos. Para saber quanto
        o kWh custa na sua casa, divida o total da última conta pelo consumo em kWh. A{" "}
        <Link to="/tarifa-de-energia">tarifa da sua distribuidora</Link> serve para comparar: é o
        preço antes dos impostos.
      </p>
    </Prose>
  );
}
