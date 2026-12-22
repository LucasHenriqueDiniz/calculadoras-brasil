import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { withLastmod } from "../scripts/move-lastmod.ts";

const SOURCE = readFileSync(new URL("../src/lib/seo-pages.ts", import.meta.url), "utf8");
const changedLines = (before: string, after: string) => {
  const old = before.split("\n");
  return after.split("\n").filter((line, i) => line !== old[i]);
};

describe("withLastmod", () => {
  it("moves the date of the page it names and of no other", () => {
    const moved = withLastmod(SOURCE, ["/calculadora-custo-carro"], "2031-02-03");
    expect(changedLines(SOURCE, moved)).toHaveLength(1);
    expect(moved).toMatch(/path: "\/calculadora-custo-carro",\s*lastmod: "2031-02-03"/);
  });

  it("tells the ranking from the distributor pages, which share one entry", () => {
    const moved = withLastmod(SOURCE, ["/tarifa-de-energia"], "2031-02-03");
    expect(changedLines(SOURCE, moved)).toHaveLength(1);
    const both = withLastmod(moved, ["/tarifa-de-energia/${page.slug}"], "2031-02-03");
    expect(changedLines(SOURCE, both)).toHaveLength(2);
  });

  it("stops at a page the file does not have", () => {
    expect(() => withLastmod(SOURCE, ["/nao-existe"], "2031-02-03")).toThrow(/found 0/);
  });
});
