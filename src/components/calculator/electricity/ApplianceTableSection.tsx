import { Prose } from "@/components/layout/PageShell";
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
      <ScrollRegion
        labelledBy="typical-use-table-caption"
        className="not-prose rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)]"
      >
        <table className="w-full min-w-[560px] text-sm">
          <caption id="typical-use-table-caption" className="sr-only">
            Consumo e custo mensal por aparelho, uso típico
          </caption>
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2.5">
                Aparelho
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                Potência
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                Uso típico
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                Consumo por mês
              </th>
              <th scope="col" className="px-3 py-2.5 text-right">
                Custo por mês
              </th>
            </tr>
          </thead>
          <tbody>
            {PRESET_TABLE.map((row) => (
              <tr key={row.name} className="border-t border-border/70">
                <th scope="row" className="px-3 py-2 text-left font-medium text-foreground">
                  {row.name}
                </th>
                <td className="px-3 py-2 text-right">{row.watts.toLocaleString("pt-BR")} W</td>
                <td className="px-3 py-2 text-right">
                  {row.hoursPerDay.toLocaleString("pt-BR")} h × {row.daysPerMonth} dias
                </td>
                <td className="px-3 py-2 text-right">{kwh(row.kwhPerMonth)}</td>
                <td className="px-3 py-2 text-right font-semibold text-foreground">
                  {formatBRL(row.cost)}
                </td>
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
