---
tags: [research, area/domain, 2026-12-13-december-rates-check]
status: active
decided: 2026-12-13
---

# Do the calculators still match the rules in force in December 2026?

> **Verdict: every rate, bracket and limit the calculators compute with still matches the primary
> sources. Three statements on the pages did not.** The IRPF page put the filing window in "março
> e abril" when it runs to the end of May, and the pension page described two rules as they stood
> before Lei 14.803/2024 and gave the PGBL condition only half its scope.

## What was checked, and against what

| figure | in the code | primary source, read 2026-12-13 | matches |
|---|---|---|---|
| minimum wage | `MINIMUM_WAGE` 1.621,00 | Decreto 12.797/2025, art. 1º | yes |
| INSS employee brackets and ceiling | `INSS_EMPLOYEE_BRACKETS`, `INSS_CEILING` 8.475,55 | INSS table, Portaria Interministerial MPS/MF 13/2026 | yes |
| self-employed 20% and simplified 11% | `inssAutonomo.ts` | same INSS table: R$ 324,20 to R$ 1.695,11, and R$ 178,31 | yes |
| partner's INSS on pró-labore, 11% to the ceiling | `cltVsPj.ts`, R$ 932,31 | 11% × 8.475,55 | yes |
| monthly IRPF table, dependant, simplified discount | `irpf-constants.ts` | Receita, "Tributação de 2026", last changed 2026-04-27 | yes |
| annual IRPF table (exercício 2027), dependant, education, simplified cap | `irpf-constants.ts` | same page | yes |
| Lei 15.270/2025 monthly and annual reductions | `irpf-constants.ts` | same page | yes |
| ANTT freight floor | `antt-freight-floor.ts`, Portaria SUROC 22/2026 | ANTT news item; no later portaria found | yes |
| Simples Nacional Anexos III and V | `simples-nacional.ts` | CGIBS: no change for optantes in 2026 | yes |

The Receita page is the one `docs/research/2026-09-04-irpf-2026-table/fetches/receita-federal-tabelas-2026.md`
records; it was re-read, not re-fetched, and no figure on it has changed.

## What was wrong on the pages

| page | it said | the rule | source |
|---|---|---|---|
| `/calculadora-irpf-2026`, FAQ | the 2027 return is filed "entre março e abril" | the 2026 return ran from 23 March to 29 May; the 2027 dates are not published | Receita FAQ "prazo" |
| `/calculadora-previdencia-complementar`, FAQ | the regressive choice is often irreversible, "confirme antes de assinar" | since Lei 14.803/2024 the choice can wait until the first redemption or benefit, and is final once made | Lei 11.053/2004, art. 1º, § 6º |
| `/calculadora-previdencia-complementar`, two FAQs | the PGBL deduction requires contributing to the RGPS | the INSS or a regime próprio, and retirees and pensioners are excused | Receita, "Despesas dedutíveis"; Q&A 335 |

## What changes in January 2027

None of it could be done on 2026-12-13, because none of it was published:

- **Minimum wage.** No decree for 2027 yet; the press projects about R$ 1.744. It moves
  `MINIMUM_WAGE`, the first INSS bracket, the INSS autônomo floor and the 5% and 11% amounts.
- **INSS table.** A new interministerial portaria follows the decree, usually in early January,
  with new brackets and ceiling.
- **IRPF.** Whether the monthly table for 2027 changes. The annual table this site uses is for
  calendar year 2026 and stays right until the page moves to calendar year 2027.
- **Simples Nacional.** The CBS starts in 2027 and replaces PIS and Cofins inside the DAS, unless
  the company chose to pay IBS and CBS outside it. Whether the Anexo III and V totals move is in
  LC 214/2025, not read here; `simples-nacional.ts` already flags it.
- **MEI ceiling.** R$ 110 mil from 2027 (LC 238/2026), already stated on the blog.
- **LCI and LCA.** PL 6.155/2026 awaits signature until 2027-01-04; the article changes after that.

## Sources

- `fetches/inss-tabela-contribuicao-2026.md`: primary.
- `fetches/planalto-decreto-12797-2025.md`: primary.
- `fetches/receita-prazo-irpf-2026.md`: primary.
- `fetches/planalto-lei-14803-2024.md`: primary.
- `fetches/receita-despesas-dedutiveis-previdencia.md`: primary.
- `fetches/antt-portaria-suroc-22-2026-noticia.md`: primary.
- `fetches/cgibs-simples-nacional-2026.md`: primary.
