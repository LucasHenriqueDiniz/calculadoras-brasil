---
tags: [research, area/domain, 2026-12-25-inss-truncation]
status: active
decided: 2026-12-25
---

# Does the payslip round the INSS, or cut it?

> **Verdict: it cuts. eSocial drops what is past the centavo in each bracket of the table, then adds the
> brackets. The site added the unrounded parts, so a net salary could miss its own deductions by a
> centavo.**

## The rule

The manual says it twice, for the pay the employer declares (S-1200, item 5.2) and for the contribution
eSocial totals (S-5001, item 2.13), and works an example: 1.045,00 × 7,5% is 78,375 and counts as 78,37.

The employer withholds what eSocial totals, so this is the figure on the payslip.

## What it changes

| gross | INSS before | INSS now | net before | net now |
|---|---|---|---|---|
| 2.500,00 | 200,69 | 200,68 | 2.299,32 | 2.299,32 |
| 4.000,00 | 368,60 | 368,58 | 3.631,40 | 3.631,42 |
| 5.000,00 | 501,51 | 501,50 | 4.498,49 | 4.498,50 |
| 6.000,00 | 641,51 | 641,50 | 4.973,39 | 4.973,39 |
| 8.000,00 | 921,51 | 921,50 | 6.040,64 | 6.040,64 |
| 8.475,55 and above | 988,09 | 988,07 | | |

At R$ 2.500,00 the page printed 200,69 of INSS and a net of 2.299,32, which add up to 2.500,01. Now the
gross less the printed deductions is the printed net at every salary.

- **R$ 988,09** is what the press gives as the 2026 maximum. It is the four parts added before losing the
  fraction, 988,0914. The payslip withholds 121,57 + 115,36 + 174,17 + 576,97 = 988,07.
- **Where the simplified discount stops winning** moves from R$ 5.754,90 to R$ 5.754,99.
- **The annual IRPF** takes twelve payslips of INSS, so it moves too: R$ 100.000 a year goes from 11.618,17
  to 11.617,92, and the tax by 7 centavos. So does what a PGBL saves: R$ 120.000 with the full 12% goes from
  2.369,70 to 2.369,63.
- **The CLT vs PJ break-even** follows the CLT net: at R$ 5.000 it goes from R$ 6.560,89 to R$ 6.560,90.

## Left out

The manual says the same of the income tax it totals (S-5012, item 1.5), and the site rounds that tax to the
centavo. How the employer settles it before declaring it was not looked up, so it stays as it is. The tape
adds up either way, because the net is worked out from the figure it prints.

## Sources

- `fetches/esocial-mos-s-1-3.md`: primary.
