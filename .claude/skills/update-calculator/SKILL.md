---
name: update-calculator
description: What changing a calculator on this site involves, from the source of a figure to the files that must move with it. Use when correcting a formula, rate or claim on a /calculadora-* page, refreshing dated data (INSS, IRPF, ANP fuel prices, ANEEL tariffs, rents, subscription prices), adding a table to a calculator, or adding a new calculator.
---

# Update a calculator

The bar: every figure a page shows is either computed by its own calculator or taken from a dated source. When all twelve were checked against that bar in October 2026, each had at least one wrong sum or false statement.

## What has to be true afterwards

**Source.** Each rate, limit, price or legal claim traces to a note in `docs/research/<date>-<topic>/research.md`, with the page that was read kept under `fetches/`. Prefer the primary source (statute, Receita, ANEEL, ANP) to an article about it. Find the source before changing the formula.

**One copy of each rule.** Shared tax parameters live in `inss-constants.ts`, `irpf-constants.ts`, `irpf-monthly.ts` and `simples-nacional.ts`, under `src/lib/calculators/`. Import them; three calculators once held their own copies, and each was wrong in a different way. The monthly and annual IRPF tables are published separately, and neither is the other times twelve.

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
| Rents and food basket, streaming plans, ANTT freight floor, INSS, IRPF, Simples | by hand, from the source named in the file's header | a new `fetches/` note and the page's `lastmod`                                                                                                                                                                                                                |

`.github/workflows/refresh-public-data.yml` runs the first two every Wednesday and opens a pull request when a figure changed. It publishes nothing: the pull request is merged by hand.

`INSS_REFERENCE_YEAR` moves once the minimum wage and the INSS table of the new year are both in, and the monthly IRPF table in `irpf-constants.ts` has been checked against the Receita's page for that year: the net-salary page dates all three with it, and it takes down the "Valores de <ano>" notice that six pages show from 1 January. The other pages still have the year typed in their table captions and descriptions.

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
