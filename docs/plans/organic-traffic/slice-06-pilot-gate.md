---
status: todo
---

# Slice 6 — The pilot gate: D9 decides scale, hold or stop

## Delivers

The decision this whole plan turns on, made from Google's numbers and not from ours.
[[2026-11-14-search-cliff-2026-07-25]] could not tell whether the site carries a site-wide demotion.
The pilot can: eleven pages of data nobody else shows in this shape, linked from pages Google already
indexes. If Google indexes them and still does not show them, that is the evidence.

Two readings, counted from the day slice 4 deployed (day 0):

| day | read | with |
|---|---|---|
| 28 | index state of the 11 cluster URLs, and of the slice 1–2 targets | `sitestats inspect calculebrasil <11 URLs>` |
| 42 | impressions, clicks and position per URL, days 14–42 | `sitestats gsc calculebrasil --dim page --start <day14> --end <day42>` |
| 42 | the same for `/calculadora-conta-de-luz`, against its July (230 impressions in 24 days) | same |

Saved under `docs/research/<date>-organic-pilot-gate/measurements/`, raw, as the October and November
notes did.

**D9**, at the top of the decisions in `ARCHITECTURE.md`, picks one row:

| result on day 42 | D9 | next |
|---|---|---|
| ≥ 9 of 11 indexed **and** ≥ 100 impressions over days 14–42 | **scale** | slice 7, then slice 8 |
| ≥ 9 indexed, 20–99 impressions | **hold** | read again on day 70 with the same bars; no new pages meanwhile |
| ≥ 9 indexed, < 20 impressions | **stop** | record the site-wide demotion as the working explanation; no slice 7 or 8; next is the owner's call (wait, or rethink the domain) |
| < 9 indexed | **fix first** | URL Inspection's reason per URL; the pages, not the site, are the problem |

The bars are judgement, set before the data so they cannot be fitted to it: 100 in 28 days for eleven
pages is under half of what one page did in July.

⚠️ **Owner:** approves D9. It is the point where the plan can end.

## Needs

Slice 4 deployed and the ten URLs submitted for indexing. Slice 5 merged at least 14 days before day
42, so the links were there for most of the window.

## Tests

None in code. The commands above are the test.

## Done when

- the two measurement files exist with the raw API output;
- D9 is in `ARCHITECTURE.md`, citing the row it took and the counts that put it there:
  `indexed N/11, impressions M, clicks K, best position P`.

## Day 28 — 2026-12-12

Index state only; impressions are day 42's read. Raw output in
`docs/research/2026-12-12-organic-pilot-gate/measurements/`:
`url-inspection-pilot-2026-12-12.txt` (`sitestats inspect`, 13 URLs) and
`url-inspection-sitemap-2026-12-12.txt` (`sitestats inspect --json`, all 37 URLs of `/sitemap.xml`).

**Tariff cluster: indexed 9/11.** Exactly on the ≥ 9 bar, so on today's count the gate is not in the
"fix first" row; one more page dropping by day 42 would put it there.

| URL | state | last crawl |
|---|---|---|
| `/tarifa-de-energia` | Submitted and indexed | 2026-12-05 |
| `/tarifa-de-energia/cemig` | Submitted and indexed | 2026-12-08 |
| `/tarifa-de-energia/enel-sao-paulo` | Submitted and indexed | 2026-12-08 |
| `/tarifa-de-energia/neoenergia-coelba` | Submitted and indexed | 2026-11-29 |
| `/tarifa-de-energia/cpfl-paulista` | **Crawled - currently not indexed** | 2026-12-08 |
| `/tarifa-de-energia/copel` | Submitted and indexed | 2026-11-14 |
| `/tarifa-de-energia/neoenergia-pernambuco` | Submitted and indexed | 2026-11-29 |
| `/tarifa-de-energia/light` | Submitted and indexed | 2026-11-15 |
| `/tarifa-de-energia/enel-ceara` | Submitted and indexed | 2026-11-15 |
| `/tarifa-de-energia/equatorial-goias` | Submitted and indexed | 2026-11-15 |
| `/tarifa-de-energia/celesc` | **Crawled - currently not indexed** | 2026-11-26 |

For both declined pages Google gives no reason beyond the coverage state: fetch `SUCCESSFUL`, robots
`ALLOWED`, `indexingState` `INDEXING_STATE_UNSPECIFIED`, no Google-selected canonical. Fetched and
declined, not blocked or folded into another URL.

**Slice 2 targets: both still Submitted and indexed.** `/calculadora-assinaturas` (last crawl
2026-12-01) and `/calculadora-conta-de-luz` (last crawl 2026-12-08).

**Sitemap-wide (37 URLs):**

| state | count |
|---|---|
| Submitted and indexed | 34 |
| Crawled - currently not indexed | 3 |

The third declined URL is `/blog/despesas-dedutiveis-autonomo` (last crawl 2026-12-06), outside the
pilot.

D9 is not written today; it waits for day 42 (2026-12-29 run).

## The redesign landed on day 40 — 2026-12-24

D10 (#86) went live on 2026-12-24, two days before day 42. It changed the look of all 37 pages, the
ten distributor pages and `/tarifa-de-energia` among them. Titles, descriptions, canonicals, JSON-LD,
addresses, header and footer links and `lastmod` stayed as they were, with two exceptions: the home
page gained a section that links the calculators by situation, and `/calculadora-custo-mudanca` had
its table corrected and its date moved.

The bars above do not move. The reading does one thing more, so that the redesign is neither credited
nor blamed for the pilot:

- `sitestats gsc` over days 14 to 39 (2026-11-28 to 2026-12-23) as well as 14 to 42. Days 14 to 39 are
  the pilot alone. If the two windows fall in different rows of the table, D9 records both and
  the owner picks; the first one is three days shorter.
- `sitestats inspect` gives the last crawl of each URL. A page whose state changed and that Google
  read after 2026-12-24 was judged with the new look.

What the redesign itself did to the traffic is a separate question, for a window that starts on
2026-12-25. Christmas and New Year fall inside it, so it is not compared with the days just before.
