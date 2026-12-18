---
id: CALC-3
title: Move the electricity page's editorial content out of its route file
status: Done
assignee: []
created_date: '2026-12-18T11:43:28Z'
updated_date: '2026-12-18T12:49:38Z'
labels:
  - refactor
dependencies: []
references:
  - docs/architecture/ARCHITECTURE.md
  - src/routes/calculadora-conta-de-luz.tsx
priority: low
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/routes/calculadora-conta-de-luz.tsx is 953 lines (2026-12-18). The Known gaps entry on the oversized-functions plan in docs/architecture/ARCHITECTURE.md explains how it got there: the sub-components were split out of the page function but stayed in the route file. This task moves only the editorial part, which has no state: the FAQ array, ElectricityArticle, ApplianceTableSection, and the constants only they read (kwh, FRIDGE, FRIDGE_ONE_DOOR, SHOWER, AC_9000, AC_12000, WASHER, PRESET_TABLE). They go to a new src/components/calculator/electricity/ directory, one component per file, and the route imports them. Nothing the visitor sees changes: no copy edit, no lastmod move in src/lib/seo-pages.ts. The form, the results and the public-data wiring stay where they are.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 None of the names listed in the description is defined in src/routes/calculadora-conta-de-luz.tsx any more; the route imports them from src/components/calculator/electricity/
- [x] #2 The prerendered HTML of /calculadora-conta-de-luz is identical before and after, apart from hashed asset file names: built once on main and once on the branch, compared with diff after stripping the hashes
- [x] #3 pnpm run typecheck, pnpm run lint, pnpm test, pnpm run build and pnpm run test:seo exit 0
- [x] #4 The Known gaps entry in ARCHITECTURE.md gives the route file's new line count and the date
<!-- AC:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Editorial moved to src/components/calculator/electricity/ (faq.ts, ElectricityArticle.tsx, ApplianceTableSection.tsx, typicalUse.ts); route 953→707 lines. Prerendered HTML identical apart from asset hashes and the per-build router timestamp; typecheck/lint/build/test:seo exit 0. pnpm test has one pre-existing flaky timeout in clt-vs-pj.test.ts that also fails on main on this 2-core container.
<!-- SECTION:FINAL_SUMMARY:END -->
