/**
 * Moves the `lastmod` of pages in src/lib/seo-pages.ts, for the refresh scripts: a page built from
 * a snapshot changes when the snapshot does. The file keeps its dates as literals, one per entry.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const SEO_PAGES = fileURLToPath(new URL("../src/lib/seo-pages.ts", import.meta.url));

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** `source` with each path's date replaced. A path is written as the file writes it. */
export function withLastmod(source: string, paths: readonly string[], date: string): string {
  return paths.reduce((text, path) => {
    const entry = new RegExp(
      `(path: ["\`]${escaped(path)}["\`],\\s*lastmod: ")\\d{4}-\\d{2}-\\d{2}(")`,
      "g",
    );
    const found = text.match(entry)?.length ?? 0;
    if (found !== 1) throw new Error(`Expected one lastmod for ${path}, found ${found}.`);
    return text.replace(entry, `$1${date}$2`);
  }, source);
}

export async function moveLastmod(paths: readonly string[], date: string): Promise<void> {
  await writeFile(SEO_PAGES, withLastmod(await readFile(SEO_PAGES, "utf8"), paths, date));
}
