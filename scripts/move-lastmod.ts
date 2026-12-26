/**
 * Reads and moves the `lastmod` of pages in src/lib/seo-pages.ts, for the scripts that change what
 * a page shows: one built from a snapshot changes when the snapshot does. The file keeps its dates as literals, one per entry.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const SEO_PAGES = fileURLToPath(new URL("../src/lib/seo-pages.ts", import.meta.url));

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The one entry of `path`, which is written as the file writes it. Its groups surround the date. */
function entryOf(source: string, path: string): RegExp {
  const entry = `(path: ["\`]${escaped(path)}["\`],\\s*lastmod: ")(\\d{4}-\\d{2}-\\d{2})(")`;
  const found = source.match(new RegExp(entry, "g"))?.length ?? 0;
  if (found !== 1) throw new Error(`Expected one lastmod for ${path}, found ${found}.`);
  return new RegExp(entry);
}

export function lastmodOf(source: string, path: string): string {
  return source.match(entryOf(source, path))![2];
}

/** `source` with each path's date replaced. */
export function withLastmod(source: string, paths: readonly string[], date: string): string {
  return paths.reduce((text, path) => text.replace(entryOf(text, path), `$1${date}$3`), source);
}

export async function moveLastmod(paths: readonly string[], date: string): Promise<void> {
  await writeFile(SEO_PAGES, withLastmod(await readFile(SEO_PAGES, "utf8"), paths, date));
}
