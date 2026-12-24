---
tags: [research, area/domain, 2026-12-24-overtime-night-hazard-pay]
status: active
decided: 2026-12-24
---

# How do overtime, night work, hazard pay and 12x36 enter a net salary?

> **Verdict: as salary. Each is worked out on the hour of the 42-hour week, salary ÷ 210, added to the
> salary, and charged INSS and income tax with it. The 42 hours are the law since 2026-12-16 and stay
> through 2027 until 12-15; from 2027-12-16 the limit is 40 hours and the divisor 200.**

## Which week is the law

| period | longest normal week | divisor | source |
|---|---|---|---|
| until 2026-12-15 | 44 h | 220 | the text EC 141 replaced; the 220 is case law |
| 2026-12-16 to 2027-12-15 | 42 h | 210 | EC 141/2026, art. 6º, I; Decreto 13.173/2026, art. 5º, I |
| from 2027-12-16 | 40 h | 200 | EC 141/2026, art. 6º, II; Decreto 13.173/2026, art. 5º, II |

A shorter contract keeps its own divisor. The page offers 40, 36 and 30 hours, at five times the week.

## The rules, one by one

| what | rule | source |
|---|---|---|
| normal hour | monthly salary ÷ divisor | Portaria MTE 2.041/2026, art. 10, § 2º |
| overtime | hour × 1.5 | CLT, art. 59, § 1º |
| Sunday or holiday worked, no day off in return | hour × 2, on top of the month | Portaria 2.041, art. 5º, § 6º; TST, Súmula 146 |
| night premium | 20% of the hour, or what the agreement sets | CLT, art. 73 |
| night hour | 52 min 30 s, from 22h to 5h: 7 by the clock are 8 | CLT, art. 73, §§ 1º and 2º |
| hazard pay | 10%, 20% or 40% of the minimum wage | CLT, art. 192 |
| hazard pay in the hour | added to the salary before dividing | TST, OJ 47 (overtime) and Súmula 139 (night) |
| weekly rest | one sixth of overtime, Sunday or holiday and night pay, when habitual | Portaria 2.041, art. 11, § 7º; Súmulas 60 and 172 |
| weekly rest on hazard pay | none: it already covers the rest | TST, OJ 103 |
| 12x36: rest, holidays of the schedule and hours after 5h | nothing extra: the monthly pay covers them | CLT, art. 59-A, parágrafo único |
| 12x36: overtime outside the schedule | earns the weekly rest, when habitual | TST, Súmula 172; art. 59-A covers only the schedule's own hours |
| INSS and income tax | on the sum | Lei 8.212/1991, art. 28, I; Lei 7.713/1988, art. 3º |
| vale-transporte | 6% of the contract salary, additions left out | Decreto 10.854/2021, art. 114, I |

## Where the sources leave a choice

- **The divisor of 12x36.** The decree sets 210 for the "duração normal", and 12x36 is not that. TST
  applied 220, reasoning from the 44-hour week that no longer exists. The schedule averages 42 hours, and
  the decree has the divisor better for the employee prevail, so the calculator uses 210. An agreement
  may set another.
- **12x36 above the average.** Sixteen shifts are 192 hours, over the 186 of a 31-day month. The decree
  has the excess compensated or paid "nos termos" of the collective agreement, and a one-hour break that
  is taken brings the shift down to 11. The page reports the hours and does not add them.
- **Weekly rest on the night premium in 12x36.** No ruling of the TST was found. The AGU's Parecer
  1324/2019 reads art. 59-A as covering it, and so does the calculator. Some payslips pay it.
- **The minimum wage as the base of hazard pay.** The STF's Súmula Vinculante 4 forbids it as an index
  and also forbids a court from replacing it, and TST's Súmula 228 is cancelled. CLT, art. 192, stands
  until a law or an agreement sets another base.
- **Weekly rest on a Sunday or holiday worked.** The Portaria gives the sixth to habitual overtime "e das
  demais parcelas variáveis", and that pay varies. Courts disagree: some rulings call it paying the rest
  twice. The calculator follows the Portaria, and the visitor can untick it.
- **One sixth.** With five days of work and two of rest, the old arithmetic (overtime ÷ working days ×
  days of rest) would give two fifths, and some lawyers argue for it. The Portaria settles it the other
  way: the two days are worth, together, what one was (art. 11, caput and § 1º), and the share is one
  sixth (§ 7º). Neither the correction of 2026-11-25 nor the two later ordinances touch those
  paragraphs. A court may still rule otherwise.

## Is it settled?

- The STF judged ADIs 8041, 8042, 8051 and 8052 on 2026-12-14 and 15, and kept 2026-12-16 as the start of
  the 42 hours. ADI 8051 is the one against the decree and Portaria 2.041.
- The STF's own note does not say what became of the two. An employers' association that read the vote
  says they stand where compatible with the amendment, the one sixth among them. The ruling itself was
  not read.

## Left out, and said on the page

- Overtime worked at night: OJ 97 puts the premium inside the overtime hour, which takes a field of its
  own.
- Hours after 5h outside 12x36 (Súmula 60, II), rural workers (25%, other hours) and rotating shifts.
- Danger pay (periculosidade), 30% of the salary (CLT, art. 193). It was not asked for. It fits the same
  selector.

## What moves next

- **January 2027:** hazard pay follows `MINIMUM_WAGE`, so the update of issue #72 moves it. The tests
  marked "2026" in `tests/calculators/extra-pay.test.ts` have to be worked out again by hand.
- **2027-12-16:** `FULL_TIME_WEEK` becomes "40h", the weekly limit in `extra-pay.ts` becomes 40, and the
  page's 42-hour option goes.

## Sources

- `fetches/planalto-ec-141-2026.md`: primary.
- `fetches/planalto-decreto-13173-2026.md`: primary.
- `fetches/dou-portaria-mte-2041-2026.md`: primary.
- `fetches/dou-portarias-mte-2141-2184-2026.md`: primary. What changed in Portaria 2.041 afterwards.
- `fetches/planalto-clt-59-59a-73-192-193.md`: primary.
- `fetches/tst-livro-de-sumulas.md`: primary.
- `fetches/planalto-tax-and-transport-bases.md`: primary.
- STF, on the ruling of 2026-12-15:
  <https://noticias.stf.jus.br/postsnoticias/stf-tem-maioria-para-manter-inicio-da-jornada-5x2-nesta-quarta-feira-16/>.
  On ADI 8051:
  <https://noticias.stf.jus.br/postsnoticias/stf-requisita-informacoes-do-governo-federal-sobre-regulamentacao-da-escala-5x2/>.
- Semesp, 2026-12-17, item 7, on the decree and the ordinances after the ruling:
  <https://www.semesp.org.br/wp-content/uploads/2026/12/17122026-comunicado-stf-conclusao-julgamento-e-confirmacao-inicio-da-jornada-de-42-horas-em-1612-e-regras-de-transicao-da-ec-no-1412026-1.pdf>.
  Secondary.
- STF, Súmula Vinculante 4: <https://portal.stf.jus.br/jurisprudencia/sumariosumulas.asp?base=26&sumula=1195>.
- ConJur, 2026-11-28, on art. 3º of the decree:
  <https://www.conjur.com.br/2026-nov-28/o-que-muda-na-escala-12x36-com-o-artigo-3o-do-decreto-no-13-173-2026/>.
  Secondary; the arithmetic of the monthly average and the 220 of the case law.
- AGU, Parecer 1324/2019: <https://ronnycharles.com.br/wp-content/uploads/2020/01/PARECER-1324-2019.pdf>.
  Read in search excerpts only.
