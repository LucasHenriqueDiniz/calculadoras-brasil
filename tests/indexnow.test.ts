import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { changedPages, datesOf } from "../scripts/indexnow.ts";

const SITEMAP = `<urlset>
  <url>
    <loc>https://calculebrasil.com/</loc>
    <lastmod>2026-10-18</lastmod>
  </url>
  <url><loc>https://calculebrasil.com/a</loc><lastmod>2026-12-30</lastmod></url>
  <url><loc>https://calculebrasil.com/b</loc><lastmod>2027-01-01T10:00:00Z</lastmod></url>
</urlset>`;

describe("indexnow", () => {
  const live = datesOf(SITEMAP);

  it("reads each page's day from the sitemap", () => {
    expect(live).toEqual({
      "https://calculebrasil.com/": "2026-10-18",
      "https://calculebrasil.com/a": "2026-12-30",
      "https://calculebrasil.com/b": "2027-01-01",
    });
  });

  it("announces what has another date than last time, however old, and new pages", () => {
    const before = {
      "https://calculebrasil.com/": "2026-10-17",
      "https://calculebrasil.com/a": "2026-12-30",
    };
    expect(changedPages(live, before, "2027-03-01")).toEqual([
      "https://calculebrasil.com/",
      "https://calculebrasil.com/b",
    ]);
    expect(changedPages(live, live, "2027-01-01")).toEqual([]);
  });

  it("announces the recent pages when there is no last time", () => {
    expect(changedPages(live, null, "2027-01-02")).toEqual([
      "https://calculebrasil.com/a",
      "https://calculebrasil.com/b",
    ]);
  });

  it("serves the key it signs with", () => {
    const key = /const KEY = "([0-9a-f]{32})"/.exec(
      readFileSync("scripts/indexnow.ts", "utf8"),
    )![1];
    const files = readdirSync("public").filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
    expect(files).toEqual([`${key}.txt`]);
    expect(readFileSync(`public/${files[0]}`, "utf8").trim()).toBe(key);
  });
});
