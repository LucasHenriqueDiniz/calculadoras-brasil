---
name: update-calculator
description: What changing a calculator on this site involves, from the source of a figure to the files that must move with it. Use when correcting a formula, rate or claim on a /calculadora-* page, refreshing dated data (INSS, IRPF, ANP fuel prices, ANEEL tariffs, rents, subscription prices), adding a table to a calculator, or adding a new calculator.
---

# Update a calculator

The bar: every figure a page shows is either computed by its own calculator or taken from a dated source. When all twelve were checked against that bar in October 2026, each had at least one wrong sum or false statement.

## What has to be true afterwards

**Source.** Each rate, limit, price or legal claim traces to a note in `docs/research/<date>-<topic>/research.md`, with the page that was read kept under `fetches/`. Prefer the primary source (statute, Receita, ANEEL, ANP) to an article about it. Find the source before changing the formula.

**One copy of each rule.** Shared tax parameters live in `payroll-values.ts`, `inss.ts`, `irpf-constants.ts`, `irpf-monthly.ts` and `simples-nacional.ts`, under `src/lib/calculators/`. Import them; three calculators once held their own copies, and each was wrong in a different way. The monthly and annual IRPF tables are published separately, and neither is the other times twelve.

**Page content comes from the calculator.** A table is built by an exported function that calls the calculator (`buildFeedingTable` in `petCost.ts` is an example). Figures in the FAQ and in worked examples are interpolated from the same results, through `src/lib/format.ts`. Where a table rounds an input for display, compute with the rounded value, so that the form gives the same answer.

**Tests with an independent expectation.** Expected values in `tests/calculators/` are derived by hand or read from the source, not copied from the function's output. If the page gained a table, `tests/seo-smoke.mjs` asserts its heading and one known row, because the table has to be in the prerendered HTML.

**What else moves with the change:**

- `lastmod` in `src/lib/seo-pages.ts`. It feeds the sitemap, the JSON-LD and the "Revisado em" on the page. No test notices a forgotten date.
- `/metodologia`, when the method changes. It once contradicted three calculators.
- Other pages that quote the figure. Search `src/routes/`, the blog included.
- The `:vN` suffix of the page's `localStorage` key, when the shape or the defaults of the saved input change. Keep the `calculadoras-brasil:` prefix (decision D2).

## Refreshing dated data

| data                                                                            | how                                                 | then                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ANP fuel prices                                                                 | `node scripts/refresh-anp-snapshot.mjs`             | nothing: the script moves the `lastmod` of `/calculadora-custo-carro`                                                                                                                                                                                          |
| ANEEL tariffs                                                                   | `node scripts/refresh-aneel-snapshot.mjs`           | the COPEL row pinned in `tests/seo-smoke.mjs`, if its tariff changed; the script moves the `lastmod` of `/tarifa-de-energia` and of the distributor pages. After the deploy, `node scripts/verify-aneel-pages.mjs <page url>` compares a published page with ANEEL |
| Rents and food basket, streaming plans, ANTT freight floor, IRPF, Simples | by hand, from the source named in the file's header | a new `fetches/` note, the page's `lastmod`, and `reviewBy` in `scripts/dated-values.ts`                                                                                                                                                                                                                |

`.github/workflows/refresh-public-data.yml` runs the first two every Wednesday and opens a pull request when a figure changed. It publishes nothing: the pull request is merged by hand.

### The minimum wage and the INSS table

Both are lists in `src/lib/calculators/payroll-values.ts`, and a new year is one new record at the end (decision D13). Nothing else holds the figures.

1. Read the act on Planalto, in the Diário Oficial or on the ministry's page. A forecast does not go in. Keep it under `docs/research/<date>-<topic>/fetches/`.
2. Add the record. `from` is the day the act says it applies from, which for the INSS table is 1 January even though the portaria comes out later. Never edit an old record: payments of that year still use it.
3. Move the `lastmod` of the pages in `PAYROLL_PAGES` (`scripts/dated-values.ts`), unless the record starts on a later day: then `dated-values.yml` moves them on that day.
4. Run the tests. `tests/payroll-year.test.ts` checks that the first bracket ends at the wage of the year and the last one at the ceiling. Its cases for the days without a table of 2027 stop running by themselves once that table is on file. The tests in `tests/calculators/` stay on 2026 (`tests/values-2026.ts`); add a few by hand for the new table.
5. In `tests/seo-smoke.mjs`, redo by hand the rows that depend on the INSS table: R$ 4.498,50 and R$ 385,11 in the salary table, R$ 220,00 in the overtime table, R$ 6.560,90 in the CLT vs PJ table and R$ 1.103,45 in the benefits table.
6. See the site on the day: `BUILD_DAY=2028-01-01 pnpm run build`, then `BUILD_DAY=2028-01-01 pnpm run test:seo`.

The note "a tabela do INSS de <ano> ainda não foi publicada" and the year in the net salary title follow from the record. The page of the annual return has its own year, `IRPF_REFERENCE_YEAR`.

`scripts/dated-values.ts` lists every value kept by hand with the day it has to be looked at again, and `.github/workflows/dated-values.yml` opens an issue on that day. After looking at the source, move `reviewBy` there, even when the value did not change.

## Adding a calculator

Check decisions D5 and D8 in `docs/architecture/ARCHITECTURE.md` first: D5 rules out new calculators until the AdSense review.

Besides the formula, its tests and the route in `src/routes/` (editorial content, FAQ, and JSON-LD through `calculatorStructuredData`), a new calculator is registered in:

- `src/data/calculators.ts`: the metadata and the `path` union;
- `src/data/calculator-defaults.ts` and `src/data/calculator-examples.ts`: the example it opens with, which the home page's display also shows. A unit test requires one for each calculator;
- `src/data/calculator-guide.ts`: at least one situation, which a unit test requires;
- `src/lib/seo-pages.ts`, and `PUBLIC_ROUTES` in `tests/seo-smoke.mjs` in the same order;
- `/metodologia`: a section, and its title in the list the smoke test checks;
- `public/llms.txt` and the counts in `README.md` and `docs/development.md`, which no test checks.

## Done when

- Typecheck, lint, tests, build and `test:seo` pass.
- If the page has a table, one of its rows typed into the form gives the same result in the running site.
- The commit or PR says what was wrong, with the figure before and after, and names the source.
