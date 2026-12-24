---
id: CALC-2
title: Run the organic-traffic pilot gate and record D9
status: To Do
assignee:
  - '@lucas'
created_date: '2026-12-18T11:43:04Z'
updated_date: '2026-12-24T13:42:40Z'
due_date: '2026-12-26'
labels:
  - search-console
milestone: m-1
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

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The redesign (D10, #86) went live on 2026-12-24, day 40. Read days 14-39 (2026-11-28 to 2026-12-23) as well as 14-42; if they fall in different rows, D9 records both and the owner picks. The bars do not move. Details at the end of the slice-06 plan.
<!-- SECTION:NOTES:END -->
