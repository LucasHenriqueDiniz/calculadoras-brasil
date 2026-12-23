/**
 * Tells IndexNow which pages changed in the last days, so that Bing reads them again soon. Bing and
 * the engines that share its list take part; Google does not.
 *
 *   node scripts/indexnow.ts            # prints the pages
 *   node scripts/indexnow.ts --submit   # sends them
 *
 * What changed comes from the `lastmod` of the live sitemap, so only a page already deployed is
 * announced, and a removed one never is. .github/workflows/indexnow.yml runs this once a day; the
 * window is longer than a day so that a failed run loses nothing, and a page may be sent twice.
 *
 * The key is not a secret: the site serves it at /<key>.txt, which is how an engine checks that who
 * announces the page is who publishes it.
 */
import { pathToFileURL } from "node:url";

const ORIGIN = "https://calculebrasil.com";
const KEY = "af40934958b2990d7e44cb777f65c830";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const WINDOW_DAYS = 2;
const DAY_MS = 86_400_000;

/** The sitemap's URLs whose `lastmod` is at most `days` before `today` (YYYY-MM-DD). */
export function changedSince(sitemap: string, today: string, days: number): string[] {
  const oldest = new Date(Date.parse(today) - days * DAY_MS).toISOString().slice(0, 10);
  return [
    ...sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})[^<]*<\/lastmod>/g),
  ]
    .filter(([, , lastmod]) => lastmod >= oldest)
    .map(([, loc]) => loc);
}

async function main(): Promise<void> {
  const response = await fetch(`${ORIGIN}/sitemap.xml`);
  if (!response.ok) throw new Error(`GET ${response.url}: ${response.status}`);
  const sitemap = await response.text();
  if (!sitemap.includes("<lastmod>")) throw new Error(`${response.url} has no dated page.`);

  const urlList = changedSince(sitemap, new Date().toISOString().slice(0, 10), WINDOW_DAYS);
  console.log(
    [`${urlList.length} pages changed in the last ${WINDOW_DAYS} days`, ...urlList].join("\n"),
  );
  if (urlList.length === 0 || !process.argv.includes("--submit")) return;

  const sent = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: new URL(ORIGIN).host,
      key: KEY,
      keyLocation: `${ORIGIN}/${KEY}.txt`,
      urlList,
    }),
  });
  if (!sent.ok) throw new Error(`IndexNow answered ${sent.status}: ${await sent.text()}`);
  console.log(`Sent: HTTP ${sent.status}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
