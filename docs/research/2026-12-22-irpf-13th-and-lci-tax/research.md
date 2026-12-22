---
tags: [research, area/content, 2026-12-22-irpf-13th-and-lci-tax]
status: active
decided: 2026-12-22
---

# Does the 13th salary enter the annual return, and is the 5% on LCI and LCA law?

> **Verdict: the 13th does not, and the 5% is.** The IRPF form asked for the 13th inside the annual
> income, which charged R$ 1.376,80 to someone on R$ 5.000 a month who owes nothing on salary alone. The article
> on exempt investments said the 5% awaited signature, a week after it was signed.

Issues #64 and #65.

## Findings

| question | rule | source |
|---|---|---|
| Is the 13th added to the annual income? | No. It is taxed only at source and separately from the other income | Lei 8.134/1990, art. 16, III; Receita Q&A 332 |
| Is profit sharing (PLR)? | No. It is taxed only at source, on its own annual table, and is not part of the annual return's base | Lei 10.101/2000, art. 3º, § 5º |
| Is holiday pay, with its extra third? | Yes. It is taxed apart in the month it is paid, and together with the other income in the annual return | Receita Q&A 178 |
| Which securities pay the 5%? | LCI, CRI, LCA, CRA and LIG, on what an individual earns, withheld at source | Lei 15.588/2026, art. 36 |
| From when? | 2027-01-01 | Lei 15.588/2026, art. 40, IV |
| Which stay exempt? | Those **issued and paid in** by 2026-12-31, also when resold later. Both conditions apply | Lei 15.588/2026, art. 38 |

Holiday pay replaces the month's salary, so an employee adds twelve salaries and the extra third, not
twelve salaries and the holiday pay.

The arithmetic of `irpf.ts` was right. Only the instruction beside the field was wrong, so no formula
changed.

`docs/research/2026-12-12-blog-tax-claims/` recorded the bill's status at the time; this note
supersedes that part of it.

## What this does not establish

- Whether the 5% settles the tax or is an advance to be adjusted in the annual return. Art. 36 does not
  say so for individuals, and the article makes no claim about it.
- How the funds that hold these securities (FII, Fiagro) pass the 5% on. Art. 36, sole paragraph,
  covers them; the article does not mention funds.

## Sources

- `fetches/planalto-lei-15588-2026.md`: primary.
- `fetches/planalto-lei-8134-1990-art-16.md`: primary.
- `fetches/planalto-lei-10101-2000-art-3.md`: primary.
- `fetches/receita-perguntas-respostas-irpf-2026-178-332.md`: primary.
