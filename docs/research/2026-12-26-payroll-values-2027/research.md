---
tags: [research, area/domain, 2026-12-26-payroll-values-2027]
status: active
decided: 2026-12-26
---

# Which payroll values change in January 2027?

> **Verdict: the minimum wage changes on 1 January, and its decree is out. The INSS table changes days
> later, by a portaria that is not out. The monthly income tax and the Simples bands this site uses go
> on as they are.**

Read on 2026-12-26, for issue #72.

| value | in 2026 | in 2027 | act |
|---|---|---|---|
| minimum wage | R$ 1.621,00 | **R$ 1.743,00** from 2027-01-01 | Decreto 13.219, of 2026-12-23 |
| INSS brackets and ceiling | 1.621,00 / 2.902,84 / 4.354,27 / 8.475,55 | not published | in 2026 it was Portaria Interministerial MPS/MF 13, signed on 9 January and in the Diário Oficial on the 12th |
| monthly income-tax table | Lei 11.482/2007, art. 1º, since May 2025 | the same: the law has no end date | none needed |
| monthly reduction | Lei 9.250/1995, art. 3º-A, since January 2026 | the same: "a partir do mês de janeiro do ano-calendário de 2026" | none needed |
| Simples, Anexos III and V, bands 1 to 5 | 6% to 21%, 15,5% to 23% | the same rates and the same parcelas | LC 214/2025, art. 519, Anexos XX and XXII |
| Simples, band 6 | 33% and 30,5% | 32,9% and 30,4% | the same; the model stops before it (D6) |

## What the site does with it

- **From 1 January to the portaria the two values are of different years.** The floor of the
  contribution salary, the 11% plan, hazard pay and the smallest pró-labore follow the wage, because
  the law ties each of them to the minimum wage in force. The brackets and the ceiling stay as the last
  portaria prints them, first bracket included, although the Constitution describes that one as "até um
  salário mínimo": a table made of half a new act would be nobody's table.
- **The table applies from 1 January all the same.** The portaria of 2026 came out on the 12th and
  covers the whole of January. So the new record starts on `2027-01-01`, whatever day it is added.
- **A payment that was due in 2026 keeps 2026's values**, and the page offers them.

## What was not found

- The Receita's page of tables for 2027: `…/tabelas/2027` answered 404, and `…/tabelas/2026` is up. The
  two laws are what says that the tax does not change. `scripts/dated-values.ts` asks for another look
  on 2027-02-01.
- An official forecast of the INSS table. The adjustment is the INPC of the year, which the IBGE closes
  around 12 January.

## Sources

- `fetches/planalto-decreto-13219-2026.md`: primary.
- `fetches/planalto-irpf-mensal-vigencia.md`: primary.
- `fetches/planalto-lc-214-2025-anexos-xx-xxii.md`: primary.
- `../2026-12-13-december-rates-check/fetches/inss-tabela-contribuicao-2026.md`: primary, and the page
  still showed the same table on 2026-12-26.
- [The ministry's notice of Portaria 13/2026](https://www.gov.br/previdencia/pt-br/assuntos/rpps/destaques/publicada-a-portaria-interministerial-mps-mf-no-13-de-9-01-2026-que-dispoe-sobre-o-reajuste-dos-beneficios-pagos-pelo-inss-e-demais-valores):
  published in the Diário Oficial of 12 January 2026.
