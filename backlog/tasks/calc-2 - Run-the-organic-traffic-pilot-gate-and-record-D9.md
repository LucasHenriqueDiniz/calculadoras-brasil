---
id: CALC-2
title: Run the organic-traffic pilot gate and record D9
status: To Do
assignee:
  - '@lucas'
created_date: '2026-12-18T11:43:04Z'
updated_date: '2026-12-18T23:59:06Z'
due_date: '2026-12-26'
labels:
  - search-console
  - organic-traffic
milestone: m-2
dependencies: []
references:
  - docs/plans/organic-traffic/slice-06-pilot-gate.md
priority: high
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Day 42 of the tariff pilot is 2026-12-26 (day 0 is slice 4's deploy, 2026-11-14). Day 28 already ran on 2026-12-12: indexed 9/11. This read also closes Google's half of organic slices 2-5. The bars and the four outcomes are in docs/plans/organic-traffic/slice-06-pilot-gate.md, set before the data on purpose: do not move them. Needs `sitestats`, which only the owner's machines have.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Raw `sitestats inspect` and `sitestats gsc` output for days 14-42 saved under docs/research/<date>-organic-pilot-gate/measurements/
- [ ] #2 D9 is at the top of the decisions in ARCHITECTURE.md, citing its row and indexed N/11, impressions M, clicks K, best position P
- [ ] #3 The owner approved D9
<!-- AC:END -->
