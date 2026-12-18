# AGENTS.md

Calcule Brasil (<https://calculebrasil.com>) is a hub of Brazilian calculators for day-to-day costs, taxes and personal finance. The stack is React, TypeScript, TanStack Start, Vite and Cloudflare Workers; every public page is prerendered.

## Commands

- Install dependencies: `pnpm install --frozen-lockfile`
- Local development: `pnpm run dev` (port 8080)
- Unit tests: `pnpm test`
- Typecheck: `pnpm run typecheck`
- Lint: `pnpm run lint`
- Build: `pnpm run build`
- SEO smoke test: `pnpm run test:seo`. It serves `dist/`, so build first or it tests the previous build.
- Full gate: `pnpm run check`

A change to routes, SEO, calculators or structured data is done when typecheck, lint, tests, build and `test:seo` pass. CI runs the same five.

A push to `main` publishes to production through Cloudflare Workers Builds. The build settings live in the Cloudflare dashboard, and `docs/deploy.md` is their only record.

## Where things are

- `docs/architecture/ARCHITECTURE.md`: the shape of the code, the dated decisions (D1 onwards), the divergences from the house style and the known gaps. The decisions bind. Read them before adding a public page, changing a tax model, or renaming the Worker or a `localStorage` key.
- `docs/research/`: the source behind each rate, price and legal claim on the site.
- `docs/pitches/` and `docs/plans/`: why each feature exists and what each slice found, with a `status` on each slice. What is open now is in `backlog/` (see Tasks and sprints). `docs/IDEAS.md` holds what is parked.
- `.claude/skills/update-calculator/SKILL.md`: what correcting, refreshing or adding a calculator involves.

Two decisions limit what gets added: D5 rules out new articles and calculators until the AdSense review, and D8 allows pages built on public data, at most ten per deploy and a week apart.

## Tasks and sprints

Open work is in `backlog/`, as [Backlog.md](https://github.com/MrLesk/Backlog.md) tasks, read and changed through its `backlog` command (version 1.57.4). A plan's next step becomes one task, with the feature as a label; the plan keeps the why and the record. The board of every project runs on the owner's home server: it reads GitHub, branches included, and only displays.

- Read: `backlog milestone list --plain`, `backlog task list --plain`, `backlog task <ID> --plain`. Change a task only through `backlog task edit`, never by editing its file: the command keeps the metadata consistent.
- Open a conversation with one line on the sprint, in Portuguese: "S3: 0 de 1 feito, o próximo é a CALC-2, no dia 26".
- A sprint is a one-week milestone, Monday to Sunday, numbered the same in every project: S3 is 2026-12-21 to 2026-12-27. At most six tasks in a sprint and ten open outside it. A later step or an idea is a draft (`backlog draft create`) or a line in `docs/IDEAS.md`. Search (`backlog task list --search <words>`) before creating one.
- What the owner asks for becomes a task of the current sprint, quoting him. If that makes seven, say which one leaves.
- Starting: set the task to `In Progress`, commit only that on the task's branch, and push the branch. That push is what moves the card on the board. Never commit a task change straight to `main`: it publishes the site.
- One task is one session and one PR. The PR that delivers it also checks its acceptance criteria, writes its final summary and sets it to `Done`. `Waiting` is for work that stopped on the owner, with the question in the notes.
- At the turn of the week, close the sprint in one PR: what is left goes back to the queue, is cut or moves to the next sprint, with the reason in its notes; then archive the done tasks (`backlog task archive <ID>`) and the milestone (`backlog milestone archive S3`). A done task stays in `backlog/tasks/` until then, so the sprint can count it.
- A task assigned to `@lucas` needs the owner or one of his machines: Search Console, AdSense, the Cloudflare dashboard. Any agent may take the others.
- What went wrong, or a large delivery that ended, gets `docs/postmortem/<slug>.md`. Not one per task.

## Implementation conventions

- Routes live in `src/routes/` and use TanStack Start file-based routing.
- `src/lib/calculators/` is pure: no I/O, no clock, no imports from outside the directory. That is why its tests need no mocks.
- The sitemap and the prerendering both depend on `src/lib/seo-pages.ts`. Its `lastmod` dates are kept by hand: move a page's date in the commit that changes the page.
- The SEO smoke test must cover any new public route, in `tests/seo-smoke.mjs`.
- Preserve the absolute canonical, Open Graph, `WebApplication`, `BreadcrumbList` and `FAQPage` on the calculators.
- For external public data, keep the timeout, the cache, the response-size limit and the manual fallback. The fallback answers HTTP 200 with `available: false` on purpose: the calculator still works when the source is down.

## Language: the repo is English, the product is Portuguese

These two rules point in opposite directions on purpose, and mixing them up reaches a visitor.

- **Everything written into the repo is English**: identifiers, comments, docstrings, test names, docs, README, commit messages and branch names.
- **Everything a visitor reads stays in Brazilian Portuguese**: page titles and descriptions, body and blog copy, form labels, user-facing error messages, SEO copy and JSON-LD. The audience is Brazilian. Translating any of it is a product regression, not a style fix.

A thrown or logged message that no component renders is code, so it is English. The hardcoded copy a `catch` block puts on screen is product text, so it stays Portuguese.

## Cautions

- Never commit secrets. Use Wrangler or the Cloudflare dashboard for secrets.
- Do not edit `dist/`, `.wrangler/`, `.tanstack/`, `node_modules/` or any other generated artefact. The generated files that are versioned: `src/routeTree.gen.ts`, `worker-configuration.d.ts` (`pnpm run cf:types`) and the ANEEL and ANP data in `src/data/` (`scripts/refresh-*.mjs`).
- Do not switch the architecture to Next.js, Remix or `src/pages/`.
- Financial and tax content must stay educational, in plain language, and must never promise a final official figure.

## House style

The general conventions come from the `hexagram` plugin: skills for architecture, naming, git, testing and so on, installed per machine. There is no `.claude/rules/` here on purpose. If the plugin's skills are available in the session, they apply, with the divergences `ARCHITECTURE.md` records. If they are not, this file and `ARCHITECTURE.md` are the standard.

## Commit hook

`.githooks/commit-msg` strips AI attribution trailers from commit messages. `pnpm install` wires it by setting `core.hooksPath`, unless that is already set to something else; in that case the hook stays inert until it is wired by hand.
