import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { changedSince } from "../scripts/indexnow.ts";

const SITEMAP = `<urlset>
  <url>
    <loc>https://calculebrasil.com/</loc>
    <lastmod>2026-10-18</lastmod>
  </url>
  <url><loc>https://calculebrasil.com/a</loc><lastmod>2026-12-30</lastmod></url>
  <url><loc>https://calculebrasil.com/b</loc><lastmod>2027-01-01T10:00:00Z</lastmod></url>
</urlset>`;

describe("indexnow", () => {
  it("announces the pages changed inside the window, across a year's end", () => {
    expect(changedSince(SITEMAP, "2027-01-01", 2)).toEqual([
      "https://calculebrasil.com/a",
      "https://calculebrasil.com/b",
    ]);
    expect(changedSince(SITEMAP, "2027-01-04", 2)).toEqual([]);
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
