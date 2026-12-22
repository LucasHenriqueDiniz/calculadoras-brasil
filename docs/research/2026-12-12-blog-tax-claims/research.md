---
tags: [research, area/content, 2026-12-12-blog-tax-claims]
status: active
decided: 2026-12-12
---

# Do the tax claims in the blog articles match the law?

> **Verdict: ten did not, across four articles, and most said the opposite of the rule.** A reader
> who followed them would have claimed deductions the Receita disallows.

Slice 6 of `docs/plans/adsense-reapplication/` left this open: the articles slice 1 kept "were not
re-read against sources". This note covers the tax and legal claims. It does not cover market prices.

## Findings

| article | it said | the rule | source |
|---|---|---|---|
| deducoes-irpf-esqueca | language classes, workshops and online courses are deductible | only early-childhood, primary, secondary, technical and higher education; languages and exam-prep courses are not | Receita Q&A 400, 414, 415 |
| deducoes-irpf-esqueca | medicine with a prescription is deductible, no limit | only inside a hospital's bill; vaccines too | Receita Q&A 392 |
| deducoes-irpf-esqueca | glasses and contact lenses are deductible | not in the closed list: orthopaedic devices, orthopaedic and dental prostheses; an intraocular lens only inside the surgery's bill | Receita Q&A 367, 374, 379 |
| deducoes-irpf-esqueca | PGBL up to 12% of gross income | 12% of taxable income, and only for who also contributes to the INSS or an RPPS | Receita Q&A 335 |
| despesas-dedutiveis-autonomo | notebook, camera and tools are deductible | capital expenditure: not deductible, nor is depreciation | Receita Q&A 434, 435 |
| despesas-dedutiveis-autonomo | fuel, insurance, maintenance and IPVA in proportion to use | only for an autonomous commercial representative | Receita Q&A 433 |
| despesas-dedutiveis-autonomo | home office by floor area, 1/4 of the home is 25% of the rent | one fifth of the bills, when the activity's part cannot be proved | Receita Q&A 436 |
| investimentos-isentos-irpf | incentivised debentures are 50% to 75% exempt | 0% for individuals | Lei 12.431/2011, art. 2º, I |
| investimentos-isentos-irpf | savings pay 70% of the Selic when it is **above** 8,5% | above 8,5% they pay 0,5% a month; 70% of the Selic applies at 8,5% or below; TR on both | Lei 8.177/1991, art. 12 (Lei 12.703/2012) |
| contador-necessario-pj | an accountant is mandatory only under Lucro Real | every company keeps books under a qualified accountant; only the "pequeno empresário", in practice the MEI, is exempt | Código Civil, arts. 1.179 and 1.182; LC 123/2006, arts. 27 and 68 |

The energy article had a different fault: it contradicted this site. It gave a refrigerator 360 kWh a
month where `/calculadora-conta-de-luz` uses Eletrobrás's 56,88. Its table and its two worked costs
now come from the calculator.

## Two rules that are changing

- **LCI and LCA.** Exempt on 2026-12-12 (Lei 11.033/2004, art. 3º, II and IV). PL 6.155/2026 taxes
  the income of new ones at 5%, and leaves alone those issued and paid in by 2026-12-31. Congress
  finished voting on 2026-12-10 and the president has until 2027-01-04 to sign or veto. **The article
  says it awaits signature, so it needs an edit after that date.**
  ✅ Signed on 2026-12-15 as Lei 15.588/2026; the article was edited on 2026-12-22:
  `docs/research/2026-12-22-irpf-13th-and-lci-tax/`.
- **MEI revenue ceiling.** R$ 81 mil in 2026, R$ 110 mil in 2027, R$ 140 mil in 2028 (LC 238/2026).

## What this does not establish

- Market figures: LCI and LCA "90% a 95% da taxa DI", an accountant's monthly fee, every price in
  `custo-pet-anual`, and the energy article's percentages (20 to 40% off the bill, 5% on standby, 40%
  more for a colder refrigerator). None has a source in this repo.
- Whether the self-employed may put the home internet bill in the livro-caixa. The Receita's list
  names telephone and mobile and not internet, and the article says so.
- The rules for the 2027 return. The Q&A is the 2026 edition, on calendar year 2025.

## Sources

- `fetches/receita-perguntas-respostas-irpf-2026.md`: primary.
- `fetches/planalto-statutes.md`: primary, the five statutes.
- `fetches/senado-pl-6155-2026.md`: primary, for the status of the bill.
- `fetches/memp-teto-do-mei.md`: primary.
