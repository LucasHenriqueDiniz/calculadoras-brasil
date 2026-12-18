---
id: CALC-1
title: Request the AdSense review once the gate passes
status: To Do
assignee:
  - '@lucas'
created_date: '2026-12-18T11:43:00Z'
updated_date: '2026-12-18T23:59:04Z'
labels:
  - owner
  - search-console
  - adsense-reapplication
dependencies: []
references:
  - docs/plans/adsense-reapplication/slice-07-gate-and-review.md
  - docs/plans/adsense-reapplication/slice-02-hubs.md
priority: medium
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The AdSense plan's last step. The code of slices 1-6 is on production since 2026-10-19; what is left reads Google's index and needs the owner. The gate, its four conditions and what already passed are in docs/plans/adsense-reapplication/slice-07-gate-and-review.md ("Remaining, in order"). Slice 2's own done-when, Google's verdict on the hubs, is the gate's first condition. Needs `sitestats`, which only the owner's machines have.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 `sitestats inspect` over every URL of src/lib/seo-pages.ts shows no Soft 404, with /calculadoras crawled after 2026-10-19; raw output saved in a dated research note
- [ ] #2 D7 is at the top of the decisions in docs/architecture/ARCHITECTURE.md: reapply or not yet, with the coverage numbers before and after
- [ ] #3 The owner sent one review request, and `sitestats adsense-sites calculebrasil` reads GETTING_READY, READY or NEEDS_ATTENTION after it
<!-- AC:END -->
