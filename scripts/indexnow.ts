/**
 * Tells IndexNow which pages changed since the last run, so that Bing reads them again soon. Bing
 * and the engines that share its list take part; Google does not.
 *
 *   node scripts/indexnow.ts <state.json>            # prints the pages
 *   node scripts/indexnow.ts <state.json> --submit   # sends them, then writes the state
 *
 * A page changed when its `lastmod` in the live sitemap is not the one the state has. The live
 * sitemap, so that a page is announced only once deployed; and the state rather than a window of
 * days, because a refresh writes its date days before somebody merges it. Without a state the pages
 * of the last two weeks go. .github/workflows/indexnow.yml runs this once a day and keeps the state;
 * a run that fails writes none, and the next one sends what it missed.
 *
 * The key is not a secret: the site serves it at /<key>.txt, which is how an engine checks that who
 * announces the page is who publishes it.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ORIGIN = "https://calculebrasil.com";
const KEY = "af40934958b2990d7e44cb777f65c830";
const KEY_URL = `${ORIGIN}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const FIRST_RUN_DAYS = 14;
const DAY_MS = 86_400_000;
const TIMEOUT_MS = 30_000;

/** Each URL of a sitemap with the day of its last change. */
export type PageDates = Record<string, string>;

export function datesOf(sitemap: string): PageDates {
  const entries = sitemap.matchAll(
    /<loc>([^<]+)<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})[^<]*<\/lastmod>/g,
  );
  return Object.fromEntries([...entries].map(([, loc, lastmod]) => [loc, lastmod]));
}

/** The pages to announce: another date than last time, or, with no last time, a recent one. */
export function changedPages(live: PageDates, before: PageDates | null, today: string): string[] {
  const oldest = new Date(Date.parse(today) - FIRST_RUN_DAYS * DAY_MS).toISOString().slice(0, 10);
  return Object.entries(live)
    .filter(([url, lastmod]) => (before ? before[url] !== lastmod : lastmod >= oldest))
    .map(([url]) => url);
}

async function read(url: string): Promise<string> {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`GET ${url}: ${response.status}`);
  return response.text();
}

async function main(): Promise<void> {
  const [statePath, flag] = process.argv.slice(2);
  if (!statePath) throw new Error("usage: indexnow.ts <state.json> [--submit]");
  const live = datesOf(await read(`${ORIGIN}/sitemap.xml`));
  if (Object.keys(live).length === 0) throw new Error("The live sitemap has no dated page.");
  const before = existsSync(statePath)
    ? (JSON.parse(readFileSync(statePath, "utf8")) as PageDates)
    : null;

  const urlList = changedPages(live, before, new Date().toISOString().slice(0, 10));
  console.log([`${urlList.length} pages to announce`, ...urlList].join("\n"));
  if (flag !== "--submit") return;

  if (urlList.length > 0) {
    if ((await read(KEY_URL)).trim() !== KEY) throw new Error(`${KEY_URL} does not serve the key.`);
    const sent = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(ORIGIN).host, key: KEY, keyLocation: KEY_URL, urlList }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!sent.ok) throw new Error(`IndexNow answered ${sent.status}: ${await sent.text()}`);
    console.log(`Sent: HTTP ${sent.status}${sent.status === 202 ? ", key check pending" : ""}`);
  }
  writeFileSync(statePath, JSON.stringify(live));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
