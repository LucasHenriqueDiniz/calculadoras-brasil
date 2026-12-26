---
tags:
  - architecture
  - status/active
---

# Architecture — Calcule Brasil

> **This file records what already holds in the code, so nobody re-decides it per feature.**
>
> It is not a rules file and it is not aspirational. The house style lives in the `hexagram`
> plugin and in <https://imgabriel.dev/architecture/>. What goes here is this project: the shape
> that is actually built, when each piece was decided, where it diverges from the house style and
> why, and what is still wrong.

**Recorded 2026-09-04**, from the tree at commit `aaad430`, and kept current through the
IRPF correction work that followed on the same day. Every count below was measured, not
remembered; the commands that produce them are in the sections themselves.

**Re-verified 2026-09-10** against `fix/adsense-small-findings`. The one rule still holds with
zero violations. Four recorded facts had drifted and are corrected in place; one was wrong when
written and is corrected with a note, because a record that quietly fixes its own errors teaches
the next reader nothing.

**Re-verified 2026-12-12**, on the maintenance branch of that day. The one rule still holds: the
greps below are empty. The tree, the counts and five known gaps had fallen behind the work of
October and November, and are corrected in place.

## How to keep this file

- **Record, do not prescribe.** Present tense, about the code as it stands.
- **Date every decision.** `Decided YYYY-MM-DD.`
- **Declare divergence from the house style, with the reason.** A divergence stated is a decision.
  A divergence unstated is a bug somebody will helpfully fix.
- **End with your own gaps.** A file that lists its own violations gets trusted.

---

## The shape

```
src/
  lib/
    calculators/        THE DOMAIN. 12 calculators, the rules they share, and the tariff maths. Pure.
    public-data/        browser-side client for the two public-data endpoints
    seo-pages.ts        37 paths + per-page lastmod. Drives BOTH the sitemap and the prerender
    structured-data.ts  JSON-LD builders (WebApplication, BreadcrumbList, FAQPage)
    useDecimalField.ts  usePersistedState.ts  keypad.ts
    site.ts  format.ts  blog.ts  chart-colors.ts  utils.ts
    brasilia-day.ts  payroll-view.ts  usePayrollYear.ts   which year's wage and INSS table a page uses (D13)
    hundred.ts  nearest.ts   the shares of a hundred squares, the table row nearest a value
  data/
    calculators.ts      metadata for the 12 calculators, keyed by slug
    calculator-defaults.ts  the example each calculator opens with
    calculator-examples.ts  the same examples, calculated, for the home page's display
    aneel-*.ts  anp-*.ts  GENERATED snapshots of the public data (scripts/refresh-*.mjs)
  routes/               THE DRIVING SIDE. TanStack Start file-based routing
    __root.tsx          the only root layout
    index.tsx           plus calculadoras.tsx, 12 calculator pages and 5 institutional pages
    api.*.ts            7 JSON endpoints, server-only
    blog/               6 articles
    tarifa-de-energia*  the tariff ranking and one page per pilot distributor (10)
  server/               THE DRIVEN SIDE
    adapters/aneel.ts   ANEEL open data  -> energy tariffs
    adapters/anp.ts     ANP price survey -> fuel prices
    bounded-fetch.ts    timeout + response-size ceiling around fetch
    edge-cache.ts       Cloudflare Cache API, keyed on the validated lookup
    normalization.ts  responses.ts  validation.ts  states.ts
  components/
    calculator/         the machine of every calculator: layout, display, fields, tape, charts
    calculator/keypad/  the on-screen keypad and which field it writes in
    ui/                 6 shadcn primitives, the ones a page uses
    layout/  content/  public-data/
  routeTree.gen.ts      GENERATED. Never edited by hand
  router.tsx
  styles.css            fonts, colour tokens and the base elements
  device.css            the parts of the design: .machine .lcd .key .tape .fanfold .sheet (D10)
  build-constants.d.ts  __BUILD_DAY__, the one build-time constant (vite.config.ts)
```

### The domain is pure, and that is measured

`src/lib/calculators/` is 21 modules that do no I/O. Every import in the directory is internal. The
shared rules (`payroll-values`, `inss`, `irpf-constants`, `irpf-monthly`, `simples-nacional`,
`antt-freight-floor`, `money`) import at most one another, and a calculator imports them or another
calculator whose answer it needs: `cltVsPj` and `beneficiosFiscais` call `salarioLiquido`, and
`previdenciaComplementar` calls `irpf`. This prints any import that leaves the directory:

```bash
grep -rnE 'from "[^"]+"' src/lib/calculators/ | grep -v 'from "\./'              # empty
```

No React, no `@tanstack/*`, no component, nothing from `src/server/`. The checks:

```bash
grep -rnE 'fetch\(|localStorage|Date\.now|new Date' src/lib/calculators/          # empty
grep -rnE 'Math\.random|process\.env|import\.meta|window\.|globalThis' src/lib/calculators/  # empty
```

All three returned nothing on 2026-12-12. **That property is why these functions test with no fixture,
no mock and no clock**, and it is the single thing this document exists to protect. A calculator
that grows a `fetch` stops being testable that way, and the cost does not show up as a failing
test — it shows up as a test nobody writes.

### The dependency graph is a tree, one direction only

12 route components import 12 calculators. **Nothing under `src/lib/calculators/` imports anything
outside itself.** There are no back-edges, so the house rule — source dependencies point inward —
holds here by construction rather than by discipline.

### How public data reaches a page

The two calculators that use live data never touch the network themselves. The path is:

```
route component
  -> src/lib/public-data/client.ts        fetch("/api/fuel-prices?…")   [browser]
    -> src/routes/api.fuel-prices.ts      validate, then edge-cache      [worker]
      -> src/server/adapters/anp.ts       parse the upstream survey
        -> src/server/bounded-fetch.ts    15s timeout, byte ceiling
```

The tariff pages and the fuel table do not take that path: they are prerendered from the snapshots in
`src/data/`, which `.github/workflows/refresh-public-data.yml` renews every week through a pull request.

Four properties AGENTS.md requires, and where each one lives:

| requirement         | where                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| timeout             | `bounded-fetch.ts`, `DEFAULT_TIMEOUT_MS = 15_000`                                                                                                                         |
| response-size limit | `bounded-fetch.ts`, `maxBytes` — checked on `content-length` **and** while streaming                                                                                      |
| cache               | `edge-cache.ts` (Cloudflare Cache API) + `s-maxage=300` in `responses.ts`, no `stale-while-revalidate` (the Cache API ignores it; a browser would not)                    |
| manual fallback     | `unavailable()` in `responses.ts` returns **HTTP 200** with `available: false`; the page then says the source is down and lets the visitor type the number                |

⚠️ **The fallback answers 200, not an error status, on purpose.** An upstream outage is a normal
state for this site, not a failure of this site: the calculator still works, the visitor just fills
one field by hand. A 5xx here would make a working page look broken to a browser and to a crawler.

Two rules decide which number stays in the field, and both live in `src/lib/public-data/`:

- **A typed value outlives a reload.** Each page saves the origin of its price beside it
  (`conta-luz:tariff-origin:v1`, `custo-carro:price-origins:v1`), and opening the page looks up only
  what the visitor did not type. Another state, another distributor or the "Atualizar" button brings
  the public price back. A typed value belongs to the state and the distributor it was typed for:
  after a change of either, a lookup that fails leaves it on screen, and the next opening tries
  again. A value saved before the origin existed is judged by `isTypedValue` (`value-origin.ts`): it
  counts as typed unless it is the page's example or a price the source gave, now or, for ANEEL, in
  any period of the snapshot.
- **Only the latest lookup counts.** `latest-lookup.ts` cancels a lookup when another starts for the
  same field, when the state changes and when the visitor types. Without it the previous state's
  answer, which can take ten seconds, landed on the new one.

## Ports

There is one driven boundary in this codebase, and it is **not** modelled as a port. Stated plainly
so the omission is not read as an oversight — see Divergences below.

| conversation                | what stands in for a port                                                                                   | adapters                                             |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| "what does public data say" | the HTTP endpoints under `src/routes/api.*.ts`, whose JSON shape is typed in `src/lib/public-data/types.ts` | `server/adapters/aneel.ts`, `server/adapters/anp.ts` |

`PublicDataResult<T>` — a union of the data and `PublicDataUnavailable` — is the closest thing to a
port contract here: both adapters return it, the client consumes it, and the discriminant
(`available`) is what the components branch on.

## Decisions

_Context, decision, and what it rules out. Newest first. A superseded entry stays, marked._

### D13 — A value set by law carries the day it starts, and the pages follow the date

**Status: decided on 2026-12-26**, for issue #72.

**Context.** The minimum wage and the INSS table were two constants with one year between them. Every
January the site was wrong until somebody edited them, and in the days between the decree and the
portaria no edit was right: the wage is the new one and the table is still the old one. A payment owed
from the year before had no page to calculate it at all.

**Decision.**

1. `payroll-values.ts` keeps a list of wages and a list of INSS tables. Each record has its first day,
   the act and the act's official address. A new year is a new record, added once the act is published,
   and the old ones stay.
2. A calculator takes the values as an argument and has no default. The domain still has no clock.
3. A page renders first with the values of the day it was built (`__BUILD_DAY__`), so that hydration
   matches, and then with those of today in Brasília (`usePayrollYear`). No deploy is needed at midnight.
4. While the INSS table belongs to an earlier year, the display, the tape and a note beside them say so.
   On the net salary and the self-employed pages one key puts last year's values in the sum. The choice
   is not saved.
5. The annual return stays on `IRPF_REFERENCE_YEAR`, whatever the date.
6. `.github/workflows/dated-values.yml` opens an issue when a value passes its review day
   (`scripts/dated-values.ts`), and commits the new `lastmod` to main when a value on file comes into
   force. That commit is the one thing in this repository that publishes without a person: it changes
   dates only, runs every check first, and the figure was already reviewed when its record went in.

**Rules out.**

- A forecast or a figure from the press as a record. The note says that the table is not out instead.
- Building the new INSS table out of the new wage and the old brackets.
- Turning the title's year before the INSS table of that year is on file.

### D12 — A calculator asks for one thing at a time

**Status: accepted on 2026-12-24**, on the net salary and the electricity pages. The other calculators
wait for the owner to watch someone older use these two.

**Context.** Who uses these calculators knows what a gross salary or a light bill is, and is often old,
on a phone, with the text enlarged. On the live site the field of the turn was the smallest text on the
display, at 15px. The page opened on a result that was not the visitor's and did not say so. The same
number could be typed in two places, and the electricity page showed 35 fields at once.

**Decision.**

1. The machine asks for one field at a time (`Ask`), by the name it has on the payslip or on the bill.
   The name and the number are the largest things on the display. The key that goes on says where to.
2. Until something is typed, the only figures are marked as an example, and the tape stays folded.
3. There is one place to type. The full form is in the page's HTML, folded under "Ver todos os campos".
   While it is open the machine works as D10 describes, and the steps wait.
4. Both write in the same state (`useGuide` keeps only which step is on the display), so no result
   depends on the way it was filled in.
5. What is optional can be skipped, and every answer is a key on the last step, which opens it again.
6. An appliance is one line that opens. Its drawing chooses it, keys set how long it is on, and the
   watts and the tariff come filled in with the catalogue's and ANEEL's.
7. No text is under 16px and the main text is 18px, on every page. What is pressed is at least 48px
   high. Sizes are in `rem`, and a layout that depends on width reads it from its container, so that
   text at 200% wraps and nothing is cut.

**Rules out.**

- Replacing a term by a looser one. IRPF, PGBL and CLT vs PJ stay, with a short sentence beside them.
- A step that moves on by itself, or one that hides what an answer changed.

### D11 — Overtime, night work, hazard pay and 12x36 live inside the net salary page

**Status: accepted by the owner on 2026-12-24, live since that day.** Google's numbers are read on
2027-03-31 (CALC-4).

**Context.** The working week went from 44 to 42 hours on 2026-12-16 (Emenda Constitucional 141/2026),
and with it the divisor of the hourly pay, from 220 to 210. Of eight overtime calculators opened on
2026-12-24, four still offered only 220. None of those that work out the night premium reached a net
salary with hazard pay in it.

**Decision.**
1. The four go in as fields of `/calculadora-salario-liquido`. There is no page for any of them.
2. They stay closed behind one key. A visitor who only wants the net salary goes through the same
   fields as before, on the keypad too.
3. With nothing extra, every result is the one from before, to the centavo. A test compares the two.
4. The rules live in `extra-pay.ts`, and their sources in
   `docs/research/2026-12-24-overtime-night-hazard-pay/research.md`.

**Amends D8.** Its item 4 leaves the net salary page as it is. This is the exception. The head term is
still not the target: the change aims at the questions about overtime, night shifts and hazard pay.

**Rules out.**
- A page per profession, per schedule or per kind of pay.
- Adding money the law leaves to a collective agreement, such as the 12x36 hours above the average. The
  page says how many they are and the visitor decides.

### D10 — The site is drawn as one calculator

**Status: accepted by the owner and live since 2026-12-24.** D9 stays reserved for the reading of D8's
pilot, which has to tell this change apart: see the note in
`docs/plans/organic-traffic/slice-06-pilot-gate.md`.

**Context.** The owner chose this direction over the current look and one alternative, both drawn for
this site. The old look was the default of its component library: a white card for each thing, with
nothing that said "calculator" or told one page from another.

**Decision.** Every page is made of four objects, and each has one job:

1. **The machine and its display** (`.machine`, `.lcd`) say what matters now: the page's title, or a
   calculator's result.
2. **Keys** (`.key`) are the only things to press. Cream is about spending, mint about a salary and its
   taxes, sun is the next step. Nothing that cannot be pressed looks like a key.
3. **Paper** is what gets read: the result as a tape, a table on fanfold paper, a long text on a sheet.
4. **The desk** is the page itself. Sections on it are divided by a dashed line, not boxed. What the
   calculators are about stands on the footer's edge (`DeskScene`): decoration, hidden from screen
   readers, moved only by the scroll.

Figures are set in Martian Mono, everything else in Rubik. On a touch screen the machine's keypad
replaces the phone's keyboard in numeric fields, with a key that gives the phone's own back.

**Rules out.**

- A card around a section, or one surface nested in another.
- A second colour for "press here", or a decorative key.
- A new visual component with its own colours: `src/styles.css` holds every colour of the site, save
  for the cardboard, the brick and the pig of `DeskScene`.
- Motion that starts by itself, with one exception: on the home page three keys press themselves, once,
  in under five seconds, and stop at the first touch. None of it runs under reduced motion.
- Figures on the home page's display that a calculator does not produce. They come from
  `calculator-examples.ts`, which runs each calculator with the values it opens with.

### D8 — Traffic comes from pages built on the site's own public data, piloted before they scale

**Status: proposed 2026-11-14.** Binding when the owner merges the PR that adds it, with
`docs/plans/organic-traffic/`. D7 stays reserved for the AdSense review, which waits for traffic.

**Context.** On 2026-11-14 the site had 0 clicks and 8 impressions in 28 days, with 26 of its 28
sitemap URLs indexed. `docs/research/2026-11-14-search-cliff-2026-07-25/research.md` traced the loss
to one day, 2026-07-25, every page and every position at once. It ruled out the deploy pipeline, a
zone change, a removal request and a current manual action, and left the cause unknown, most
consistent with a site-wide judgement on Google's side. July's impressions came from long-tail
questions ("39 kwh em reais") at positions 6–8. Head terms never left positions 85–96.
`docs/research/2026-11-14-public-data-pages/research.md` found that ANEEL's open data gives 103
distributors' tariffs with a series back to 2010 for 88 of them, and that the pages already ranking for
"valor do kwh <distribuidora>" show the current tariff but not the history or the rank.

**Decision.**
1. New traffic is sought with pages whose numbers come from the public datasets the site already
   reads (ANEEL tariffs first, ANP fuel prices second), each carrying history or comparison that no
   other page on the site carries.
2. They ship as a pilot (one hub and ten distributor pages), and Google's own numbers 28 and 42 days
   later decide whether to scale, hold or stop. That decision is D9.
3. At most ten new pages per deploy, at least seven days apart.
4. No more work targets the head terms "calculadora salário líquido" and "clt vs pj". The two pages
   stay as they are.
5. The two URLs still "Crawled - currently not indexed" on 2026-11-14 are handled by D5's rule, not
   reopened here.

**Amends D5.** D5 ruled out "new articles or calculators until the review". That assumed the existing
pages could earn traffic once fixed. They are fixed and indexed and earn none, and the review now waits
for traffic. Data pages are allowed before the review. New articles stay ruled out.

**Rules out.**
- A page per kWh value, per city, per query wording, or any page that would read the same as another
  with the names swapped. That is the scaled-content pattern Google's spam policy names, and the site
  published 52 pages in four days in June.
- Publishing the 103 distributors at once.
- Head-term work, unless Search Console shows one of those pages back inside the top 20 for its head
  term, which would reopen it.
- Expecting an infrastructure fix to restore July. The research found nothing broken.

**What it does not settle.**
- Why the site dropped on 2026-07-25.
- Whether a site-wide demotion exists. The pilot is the test; D9 records the answer.
- Search volume in absolute numbers. The research has Trends ratios and July's impressions, not counts.

### D6 — The PJ side is a one-person service company in the Simples Nacional

**Context.** `/calculadora-clt-vs-pj` charged the PJ 20% INSS, uncapped, on the whole invoice, and
taxed the whole invoice with the IRPF table. `docs/research/2026-09-05-pj-tax-model/research.md`
showed this invents R$ 2.413 a month of contribution at a CLT salary of R$ 10.000 and biases every
verdict toward CLT. It left the fix as a product decision. Slice 4 of
`docs/plans/adsense-reapplication/` found the page ranking first for the query modelling Simples,
Fator R and pró-labore.

**Decision.** The PJ is a one-person service company in the Simples Nacional. Its net is:
- the invoice;
- less the DAS at the effective rate of LC 123/2006, art. 18, § 1º-A, with RBT12 taken as twelve
  times the monthly invoice;
- less 11% INSS on the pró-labore, capped at the RGPS ceiling;
- less the IRPF on the pró-labore, on the same monthly rules as `calculateNetSalary`;
- less the company's costs;
- less 10% on the whole distribution when it exceeds R$ 50.000 in a month (Lei 9.250, art. 6º-A).

Three pró-labore strategies are computed, and the best net is kept, as an accountant would:
- 28% of the invoice, which meets the Fator R and taxes in Anexo III;
- the minimum wage, which taxes in Anexo V;
- whatever pró-labore leaves exactly R$ 50.000 to distribute, when that pays.

The third was added the same day, after the tests showed the net falling by about R$ 5.000
where the distribution crosses the threshold.

Above R$ 3,6 milhões a year the page warns rather than computes, because the effective rate
falls there as ISS leaves the DAS.

Decided 2026-10-18, by the owner, choosing among the four options the 2026-09-05 note listed. Sources:
`docs/research/2026-10-18-pj-simples-nacional/research.md`, all primary.

**Rules out.**
- The flat 20% and the table on the whole invoice.
- A fixed accountant percentage. Costs are a monthly amount the visitor gives.
- Modelling Lucro Presumido, MEI or service export on this page. Each is a different calculator,
  and the page says it does not cover them.

**What it does not settle.**
- The tax reform's effect on the DAS (LC 214/2025, not read).
- The CLT side's `1/12 + 15%` for 13th, FGTS and holidays, which no research has examined.

### D5 — Cut what Google declined, and measure by what Google keeps, not by word count

**Context.** AdSense rejected the site for "Conteúdo de baixo valor" on 2026-09-07. That was at
least the second rejection: commit `efed25d` records an earlier one before 2026-07-27. The first
response, #2 and #13, expanded articles until they cleared word-count bars, and closed every
mechanical row of the 2026-09-10 audit. On 2026-10-18, Google's own APIs showed what that bought
(`docs/research/2026-10-18-adsense-reapplication/research.md`):
- Google indexes 20 of the 51 public pages, and 7 of the 26 articles.
- Google crawled and declined the two longest articles, 1619 and 1579 words, and indexes
  articles of 494 and 547.
- Google classifies `/calculadoras` as a Soft 404.
- Search impressions fell from 24.2 a day to 0.21 on 2026-07-25.
- An AdSense review covers the whole site.

**Decision.**
1. The 22 pages Google declined (19 articles, 3 comparisons) are merged into an indexed sibling
   behind a 301, or removed with a 410. A page is kept only with a written reason.
2. Hubs and calculators are judged by Google's coverage state from URL Inspection, and the
   calculators also by a written answer to what each does that its top competitor does not.
3. Added value on a calculator comes from the site's own engine, as tables and worked examples,
   and not from more prose.
4. Review is requested once, after all of it ships, recorded as D7 (D6 went to the PJ model).

Decided 2026-10-18. Pitch: `docs/pitches/adsense-reapplication.md`.

**Rules out.**
- Expanding articles to a word count. It was tried twice and Google declined the result.
- Requesting review after each slice. A whole-site review of a half-done site risks a third
  rejection, and the Policy center documents a lockout after "several" recent ones.
- New articles or calculators until the review. The site already has more pages than Google
  keeps.

**What it does not settle.**
- Whether Search indexing and the AdSense review judge by the same standard. They are separate
  systems, and the link is inferred from Google using the same vocabulary for both.
- Dropping a calculator that Google indexed. That stays a separate decision per page.

### D4 — The canonical URL is the no-slash form, and the asset server serves it

**Context.** Prerendering writes `dist/client/<route>/index.html`. `wrangler.jsonc` declared no
`assets` block, so the asset server ran on its default `html_handling` of `auto-trailing-slash`,
which answers `/calculadora-irpf-2026` with a **307** to `/calculadora-irpf-2026/`. Every
canonical tag and all 51 sitemap entries use the no-slash form, so the canonical URL was a URL
that never returned 200 — across the 24 pages that declare one. Google's AdSense review had
rejected the site three days earlier; `ADS-CRAWL-05` is this.

**Decision.** `"assets": { "html_handling": "drop-trailing-slash" }`. The published form now
serves 200 directly and the slash form redirects to it. Decided 2026-09-10, verified on workerd
via `wrangler dev` over the build **and** on the deployed branch preview — not on `vite preview`,
which does not use the asset server and is exactly why `pnpm run test:seo` never caught this.

**Rules out.** Rewriting every canonical and the sitemap to the trailing-slash form. That fixes
the mismatch too, and leaves 50 URLs redirecting instead of zero. Inverting the direction removes
the redirect from every URL Google is given; what still 307s is a form nothing links to, nothing
sitemaps and no canonical declares.

**What it does not fix.** The residual redirect is still a 307 rather than a 301. Cloudflare's
`html_handling` status code is not configurable, so `ADS-CRAWL-04` is closed in substance and not
in letter. Changing it would mean putting a redirect layer in front of the asset server, which
buys a status code on a URL nobody publishes.

⚠️ **Note, 2026-10-18.** `vite preview` now runs the Workers asset server: with
`@cloudflare/vite-plugin` 1.54.2 it answered `/calculadora-irpf-2026/` with a 307 to the no-slash
form, and applied `public/_redirects`. Whether the claim above held in September was not
re-checked; it does not hold now. The decision itself is unaffected. See
`docs/plans/adsense-reapplication/slice-01-declined-pages.md`.

### D3 — IRPF 2026 is the official Receita table **plus** the Lei 15.270/2025 redutor

**Context.** `calculateIrpf` carries a bracket table that matches no published source, and its
first test found four defects in it. What the correct table is was the blocking question; the
answer turned out to have a second half nobody had asked about.

**Decision.** The domain implements the Receita's annual table for ano-calendário 2026
(exemption R$ 29.145,60; parcels 2.185,92 / 4.729,91 / 8.105,85 / 10.904,66) **and** the annual
redutor of Lei 15.270/2025 — up to R$ 2.694,15 below R$ 60.000, then
`8.429,73 − 0,095575 × rendimento` until it reaches zero at R$ 88.200, capped at the tax due.
Decided 2026-09-04. Research and sources:
`docs/research/2026-09-04-irpf-2026-table/research.md`.

**Rules out.** Modelling the 2026 exemption as a bracket change. The law left the brackets alone
and subtracts a separate reduction from the tax they produce, so a single table cannot express it
however the numbers are chosen. It also rules out the flat 10% INSS: the correct progressive
contribution already exists in `inss.ts` in the same directory.

### D2 — `calculadoras-brasil` stays as the persisted-data prefix

**Context.** The project is `calcule-brasil` everywhere that crosses the repo boundary: the Worker
script, the preview Worker, `calculebrasil.com`, `package.json`, the product name, and since 2026-12-25 the
GitHub slug too. What still says `calculadoras-brasil` is not a name at all: the prefix of **9 `localStorage` keys** across 4 route components
(`calculadoras-brasil:conta-luz:tariff:v1`, `calculadoras-brasil:custo-carro:uf:v1`,
`calculadoras-brasil:anp:${uf}:${fuel}`, and six more), plus the `service` field of
`/api/health`.

**Decision.** The split is left as it is, and `calculadoras-brasil` is recorded here as a
**documented exception** to the naming convention. Decided 2026-09-04.

**Rules out.** Renaming the prefix, which the `naming` skill classes as a data migration rather
than a `git mv`: those keys are state in the browser of every returning visitor, and changing the
prefix orphans all of it silently — no error, no log, just inputs that stopped being remembered.
The GitHub URL is a second cost: it is rendered on the live About page and was submitted to
AdSense as proof of author identity. Aligning the names buys nothing that is currently ambiguous.

**What would reverse this.** A key-versioning scheme that migrates old keys on read — at which
point the rename costs one migration function instead of every visitor's saved state.

### D1 — The Worker keeps the name `calcule-brasil`

**Context.** The `naming` skill asks for `<owner>-<project>-<resource>-<env>`. The production
Worker is `calcule-brasil` and its preview sibling is `calcule-brasil-preview`, so production
carries no `-env` segment and neither carries an owner prefix.

**Decision.** The Worker is **not** renamed. Decided 2026-09-03.

**Rules out.** The rename, on four measured grounds: the name is an address, not a label
(`calcule-brasil.lucas-hdo.workers.dev` answers 200 while an invented sibling answers 404);
changing `name` in `wrangler.jsonc` creates a _second_ Worker rather than renaming the first;
deployment history — every rollback target the site currently has — belongs to the script and does
not follow; and the apex route is dashboard state, since `wrangler.jsonc` declares no `routes`
block.

**Evidence, in full:** `docs/architecture/worker-name-decision.md`, including the two facts that
could **not** be determined (whether the apex is a Custom Domain or a route pattern, and the
production deployment count) because the 1Password CLI was not signed in. Neither changes the
decision; both only raise the price of a rename.

## Divergences from the house style

| what                                                                  | house style says                                                                                                        | here                                                                                                                                                   | why                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **No `ports/` and no `application/` layer**                           | four layers always — domain, ports, application, adapters                                                               | two: a pure domain (`lib/calculators/`) and a driven side (`server/`), with route components orchestrating directly                                    | This is a site of pure functions plus **two read-only adapters**. There is no write path, no transaction, no second implementation of anything, and no use case shared by two entry points. A port here would be a contract with exactly one implementation and one caller. **Stated as a position, not an accident.**                                                                                                                                                           |
| **`server/` is not `adapters/driven/`**                               | driving and driven, everywhere, never mixed vocabularies                                                                | `src/server/` for the driven side, `src/routes/` for the driving side                                                                                  | The framework owns `src/routes/` — TanStack Start file-based routing is not negotiable without leaving the framework. Renaming only `server/` would put half the vocabulary in place and half not, which is worse than neither.                                                                                                                                                                                                                                                  |
| **The core is not deterministic, and does not claim to be**           | the house style's second commitment is a replayable core: no floats in state, seeded rng behind a port, state as a fold | none of the seven rules is implemented, and `money.ts:20` is `Math.round(amount * 100) / 100` — float arithmetic with a rounding step, not fixed point | Nothing here is persisted and nothing is replayed: there is no state, no command log and no second replica, so rules 2–7 have no subject. Rule 1 does have one — the arithmetic should give the same centavo on every machine — and float rounding is where a cent can move. **Recorded 2026-09-10 as a divergence rather than a gap**, because adopting fixed point across 12 calculators is a decision about this project's ambitions, not a defect anyone has been bitten by. |
| **No `.mcp.json`, no `docs/.obsidian/`**                              | the scaffold ships both; `docs/` is an Obsidian vault                                                                   | neither is present                                                                                                                                     | `docs/` here is plain markdown read in an editor and on GitHub. The two belong together — the `obsidian` MCP server exists to serve a vault — and neither is used. Recorded 2026-09-04 as deliberate, so the next audit finds a reason instead of an omission.                                                                                                                                                                                                                   |
| **No `.claude/statusline.sh`, no `statusLine` key**                   | the scaffold ships both                                                                                                 | `.claude/settings.json` carries the `hooks` block only, byte-identical to the template                                                                 | Per-machine cosmetics. The hooks are the half that does work. Recorded 2026-09-04 as deliberate.                                                                                                                                                                                                                                                                                                                                                                                 |
| **`docs/` has no `postmortem/`, `roadmap/`, `product/`, `diagrams/`** | the vault ships all of them                                                                                             | `architecture/`, `pitches/`, `plans/`, `research/` and `deploy.md`                                                                                     | Empty folders are maintenance surface. Each is created the first time it has a real document, not before — `research/` was created on 2026-09-04 when it got one. Recorded 2026-09-04.                                                                                                                                                                                                                                                                                           |

## What is not in the repository

Four build settings live in the Cloudflare dashboard, not here, and `docs/deploy.md` is the only
record of them. The Worker is published by **Workers Builds** on push; `.github/workflows/ci.yml`
runs typecheck, lint, tests and the SEO smoke test. Only the last one builds, because it reads the
prerendered HTML; there is no build job of its own, because Workers Builds already is one. `wrangler.jsonc` declares no `routes` block, so the mapping from `calculebrasil.com` to this
Worker is dashboard state too.

## Known gaps

The violations that exist right now.

- [x] **`/calculadora-irpf-2026` tells the visitor health expenses have no limit, and then caps
      them.** ✅ Resolved: the cap is gone from `irpf.ts`, and the copy was right. The form hint says "Sem limite legal. Mantenha comprovantes." and the FAQ says "Sim,
      completamente. Sem limite legal" — while `MAX_DEDUCTION_HEALTH = 2666.67` silently truncates
      the figure they typed. The law agrees with the copy; the module does not. This is the most
      visible contradiction left on the page, and it is a product decision rather than a defect:
      the constant's own comment already says "no official cap exists". Out of scope in
      `docs/pitches/irpf-calculation-defects.md`; no plan covers it.
- [ ] **The ano-calendário 2026 filing thresholds are not published, and the site quotes 2025's.**
      Researched 2026-09-05: `docs/research/2026-09-05-filing-and-pension-limits/research.md`. The
      three contradictions this entry used to list are resolved — none of the site's own figures was
      current, and on one of them the rule is not a monetary figure at all:
      | rule | site said | is |
      |---|---|---|
      | filing, income | R$ 28.559,70 **and** R$ 33.888 | **R$ 35.584,00**, ano-calendário 2025 |
      | filing, assets | R$ 300 mil **and** R$ 800 mil | **R$ 800.000,00** |
      | pension deduction | "R$ 63.454/ano (13%)" **and** "12%" | **12% do rendimento tributável, no R$ ceiling** |
      The R$ 63.454 figure was a category error rather than a stale number: the Receita's own FAQ
      says _"até o limite de 12% do rendimento tributável"_ and names no monetary cap, so every
      reference was deleted rather than updated. What stays open is smaller and unavoidable: this
      site's calculators compute **ano-calendário 2026**, filed in 2027, and those thresholds are
      not published. The copy now gives the current figure, says which year it covers, and says the
      next is not out — which is accurate today and needs revisiting when the Receita publishes.
- [ ] **The `oversized-functions` plan closed all four slices and the two files got bigger.**
      Measured 2026-09-10:

      | file | 2026-09-04 (`aaad430`) | now | |
          |---|---|---|---|
          | `calculadora-conta-de-luz.tsx` | 723 | **825** | +102 |
          | `calculadora-custo-carro.tsx` | 692 | **811** | +119 |
          | `livingAlone.ts` | 225 | 225 | — |
          | `carCost.ts` | 317 | 298 | −19 |

          The slice subjects are accurate about what they measured: `ElectricityPage` did go from 559
          lines to 197, and `CarCostPage` from 477 to 66. But `git show --stat` on both commits lists
          **one source file each** — the route file itself, plus docs. Nothing was extracted to a new
          module, so the sub-components landed beside the function they came out of and the file grew
          by the wiring.

          **This entry used to describe a file problem** — "they hold form state, persistence,
          public-data fetching, editorial copy and JSON-LD in one file" — and none of those concerns
          left the file. `calculadora-conta-de-luz.tsx` now holds `TariffSection`, `ApplianceRow`,
          `ApplianceSection`, `ElectricityResults`, `ConsumptionTable`, a 95-line `ElectricityArticle`
          of editorial JSX, the FAQ array and `DEFAULT_APPLIANCES`, then the route and the page.

          Function size and file size are two limits, and the plan moved one at the cost of the other.
          `src/components/calculator/` already holds 8 shared calculator components and is the obvious
          destination. **Whether to reopen the plan or to record the file limit as a divergence for
          route components is a decision nobody has taken** — it is recorded here so the four
          `status: done` slices are not read as this gap being closed.

          Note also that by this entry's own standard — file line count against 200 — **20 files are
          over**, so naming two was always a selection rather than a census. The two named are the
          extremes.

          ✅ Partially resolved 2026-12-18 (CALC-3): the editorial part of
          `calculadora-conta-de-luz.tsx` — the FAQ array, `ElectricityArticle`,
          `ApplianceTableSection` and the constants only they read — moved to
          `src/components/calculator/electricity/`, and the route file is now **707 lines**.
          `calculadora-custo-carro.tsx` and the form/result sub-components are untouched.
          (Since 2026-12-23 the result sub-components are `ElectricityTape` and `CarCostTape`, thin
          calls to the shared `ResultTape`, and the defaults live in
          `src/data/calculator-defaults.ts`.)

- [x] **`blog/quanto-custa-morar-sozinho.tsx` is 278 lines** ✅ Closed 2026-10-19: the article was
      merged into its calculator with a 301 (D5). It was 278 lines, up from 147. Introduced 2026-09-10
      by the content rewrite that took the article from 286 to 1127 words, which was the fix for
      an AdSense `ADS-CONTENT-03` failure. It is prose in JSX rather than logic, but the 200-line
      limit does not carve that out, and the same tension applies to the six other blog and
      `comparar` files over 200. Recorded rather than resolved: the same open decision as the
      entry above.
- [x] **Portuguese identifiers in the domain.** ✅ Resolved: the four slices of
      `docs/plans/english-domain-identifiers/` are done. File names such as `salarioLiquido.ts` stay.
- [x] **`/calculadora-clt-vs-pj` overstates what a PJ must invoice, and its FAQ was right all
      along.** ✅ Resolved 2026-10-18 by D6: the PJ is a one-person Simples Nacional company, the
      11% is capped and levied on the pró-labore, and the break-even now sits 10%–39% above the
      gross for salaries of R$ 3.000–30.000. Researched 2026-09-05: `docs/research/2026-09-05-pj-tax-model/research.md`. The
      module charges `INSS_RATE_PJ = 0.2` uncapped on the whole invoice. The sócio's contribution
      is **11%**, **capped at the RGPS ceiling** (`0,11 × 8.475,55 = R$ 932,31/month`), and levied
      on the **pró-labore**, not the invoice — the 20% is the _patronal_ contribution, owed by the
      company, and only outside Simples Nacional. At a CLT gross of R$ 10.000 the module invents
      R$ 2.413,72 a month of contribution nobody owes, and answers +67% where the source's worked
      case is +30% to +40%. **The FAQ's "25% a 40%" needs no change; the arithmetic does.** The
      module also models no Simples Nacional at all, while the page's own FAQ and disclaimer
      describe one. Which of the four options to take is a product decision the research
      deliberately leaves open — they range from capping the contribution to modelling the Fator R.
- [x] **`/calculadora-salario-liquido` labels annual inputs as monthly.** ✅ Resolved 2026-10-18
      (commit `dca8d9d`): the question below was settled in law, since Lei 9.250 art. 4º has no
      health or education in the monthly base, so both fields left the page, and the pension
      is read as typed. The fields read "Gastos
      **mensais** com educação/saúde" and "Previdência complementar **mensal**", and the module
      consumes them as annual amounts — a 12x error for anyone who fills them. The education hint
      contradicts its own label in one line: "Gastos mensais… (limite: R$ 3.561,50/**ano**)".
      Pre-existing, and entangled with the open question of whether those deductions belong in a
      monthly withholding at all (in law they belong to the annual adjustment).
- [ ] **Result fields nothing renders.** `totalEarnings` in `previdenciaComplementar`, once
      `rendimentoTotal`; `projection` left on 2026-12-22. Narrowed 2026-10-18: the CLT
      vs PJ details, the dependants input and the salary breakdown are now rendered, and
      `regimeSimplificado` is gone, because the law picks the route and the module now does too.
- [x] **`previdenciaComplementar` headlines a saving from a rate the visitor cannot set.** ✅ Resolved
      2026-10-18: the visitor gives an income, and the saving is the IRPF calculator's own tax
      without the PGBL less the tax with it, on the better return each time.
      `aliquotaIrpfAtual` is hardcoded at 22,5% with no control, yet "Economia IRPF/ano" is shown
      as though it were the visitor's own figure.
- [ ] **`nextId()` draws ids from `Date.now()` at module scope**, in
      `calculadora-conta-de-luz.tsx:44` — and **only** there.

      ⚠️ **Correction, 2026-09-10.** This entry used to add "and again in
          `calculadora-assinaturas.tsx`". That was wrong when written, not stale. That module's
          `nextId` is `` `subscription-${++id}` `` — a pure counter, with no clock in it — and
          `git log -S "Date.now" -- src/routes/calculadora-assinaturas.tsx` returns nothing, so it
          never had one. It is the shape determinism rule 5 asks for, and it was being listed as a
          violation of it. Kept visible because this file's standard is "measured, not remembered",
          and this one was remembered.

          Two other `Date.now()` call sites exist and are **not** this bug:
          `calculadora-custo-carro.tsx:118` and `:225` read the clock for a fuel-price cache TTL,
          which is a cache deciding whether it is stale rather than state drawing its identity.
          `components/ui/sidebar.tsx:643` uses `Math.random()` for a skeleton's width — cosmetic, in
          an unmodified shadcn primitive, and never in state.
          `DEFAULT_APPLIANCES` calls it while the module is evaluated, so a prerendered page bakes in
          build-time ids and the browser generates different ones. The `architecture` skill's
          determinism rules name the remedy — derive ids from a stable key rather than drawing them.
          ⚠️ **No production symptom was found**, so this is latent rather than broken: see the
          correction below. Low priority; recorded so it is not rediscovered as a surprise.

          **Correction, 2026-09-05.** An earlier version of this entry claimed
          `/calculadora-conta-de-luz` fails hydration in production and blamed `nextId()`. **Both
          halves were wrong**, and the measurement that settled it is worth keeping:

          | where | result |
          |---|---|
          | dev server, `/calculadora-conta-de-luz` | hydration fails |
          | dev server, `/metodologia` — static, no calculator state | hydration fails too |
          | `<main>`, `<header>`, `<footer>` SSR vs client on `/metodologia` | **byte-identical**, 19.647 chars |
          | `<head>` SSR vs client | **differs** |
          | the differing element | `<link rel="stylesheet" href="/@tanstack-start/styles.css?routes=…" data-tanstack-router-dev-styles="true">` |
          | that element in production | **absent** — `document.querySelectorAll('[data-tanstack-router-dev-styles]').length === 0` |
          | production console, `/metodologia` and `/calculadora-conta-de-luz` | **no errors at all** |

          The mismatch is TanStack Start's **dev-only** stylesheet injection. The `nextId` id
          difference visible in React's tree diff is downstream of hydration already having aborted on
          the head, not its cause. The lesson for the next reader: a hydration error in `pnpm run dev`
          is not evidence of one in production, and the deployed preview is the cheap way to tell.

- [x] **`ADSENSE-CHECKLIST.md` sits at the repo root**, dated 2026-06-26 with 3 of 7 fixes still
      open. It is a roadmap document living outside `docs/`, and it has not moved in two months.
      ✅ Resolved 2026-10-19: deleted in slice 6 of [[adsense-reapplication]]. It graded itself 63/63
      before a rejection; the owner's 12 answers now live in `docs/adsense/owner-attestations.md`, and
      the verdict comes from the auditor's report in slice 7, whose `Unknown` rows survive into it.
- [ ] **The adapters are only partly tested.** `tests/aneel-distributors.test.ts` covers the
      distributor list and `tests/anp-workbook-link.test.ts` covers finding the weekly workbook.
      Nothing covers `fetchAneelTariff` or the reading of the workbook itself: a column renamed
      upstream is caught only by a visitor seeing the fallback message.
