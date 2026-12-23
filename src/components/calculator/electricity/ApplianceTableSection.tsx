import { Prose } from "@/components/layout/Prose";
import { ScrollRegion } from "@/components/layout/ScrollRegion";
import { EXAMPLE_TARIFF } from "@/lib/calculators/electricityBill";
import { formatBRL } from "@/lib/format";
import { PRESET_TABLE, kwh } from "./typicalUse";

export function ApplianceTableSection() {
  return (
    <Prose>
      <h2>Quanto cada aparelho gasta por mês</h2>
      <p>
        A tabela abaixo foi calculada pela própria calculadora, com o uso típico de cada aparelho e
        a tarifa de exemplo de {formatBRL(EXAMPLE_TARIFF)} por kWh. Ela está em ordem de consumo: os
        primeiros da lista são onde a economia rende mais.
      </p>
      <ScrollRegion labelledBy="typical-use-table-caption">
        <table>
          <caption id="typical-use-table-caption" className="sr-only">
            Consumo e custo mensal por aparelho, uso típico
          </caption>
          <thead>
            <tr>
              <th scope="col">Aparelho</th>
              <th scope="col" className="text-right">
                Potência
              </th>
              <th scope="col" className="text-right">
                Uso típico
              </th>
              <th scope="col" className="text-right">
                Consumo por mês
              </th>
              <th scope="col" className="text-right">
                Custo por mês
              </th>
            </tr>
          </thead>
          <tbody>
            {PRESET_TABLE.map((row) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                <td className="text-right">{row.watts.toLocaleString("pt-BR")} W</td>
                <td className="text-right">
                  {row.hoursPerDay.toLocaleString("pt-BR")} h × {row.daysPerMonth} dias
                </td>
                <td className="text-right">{kwh(row.kwhPerMonth)}</td>
                <td className="text-right font-semibold">{formatBRL(row.cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <p>
        Geladeiras e freezer aparecem com a potência média, não a da etiqueta, porque o compressor
        não fica ligado o tempo todo. Os demais usam a potência típica do aparelho. Para o seu caso,
        adicione os aparelhos no formulário acima com a potência e o tempo de uso reais.
      </p>
    </Prose>
  );
}
