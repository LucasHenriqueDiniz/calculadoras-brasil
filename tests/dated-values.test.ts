import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DATED_VALUES,
  PAYROLL_PAGES,
  overdueOn,
  overdueReport,
  pagesToRepublish,
} from "../scripts/dated-values.ts";
import { lastmodOf } from "../scripts/move-lastmod.ts";
import { INSS_TABLES, MINIMUM_WAGES, yearOf } from "../src/lib/calculators/payroll-values";

const SEO_PAGES = readFileSync(new URL("../src/lib/seo-pages.ts", import.meta.url), "utf8");
const nextYear = Math.max(...MINIMUM_WAGES.map(yearOf)) + 1;
const names = (day: string) => overdueOn(day).map(({ name }) => name);

describe("the review alarm", () => {
  it("points at files and sources that exist", () => {
    for (const { file, reviewBy, sourceUrl } of DATED_VALUES) {
      expect(existsSync(new URL(`../${file}`, import.meta.url)), file).toBe(true);
      expect(reviewBy).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(sourceUrl).toMatch(/^https:\/\//);
    }
  });

  it("is quiet on the day this was written, and on 1 January", () => {
    expect(names("2026-12-26")).toEqual([]);
    expect(names("2027-01-01")).toEqual([]);
    expect(overdueReport([])).toBe("");
  });

  // Until the table of 2027 is on file.
  it.skipIf(INSS_TABLES.some((table) => yearOf(table) === 2027))(
    "asks for the INSS table from 15 January",
    () => {
      expect(names("2027-01-14")).toEqual([]);
      expect(names("2027-01-15")).toEqual(["Tabela do INSS"]);
    },
  );

  it("asks for the next minimum wage on the day the year of the newest one ends", () => {
    expect(names(`${nextYear - 1}-12-31`)).not.toContain("Salário mínimo");
    expect(names(`${nextYear}-01-01`)).toContain("Salário mínimo");
  });

  it("reports what is due, from its day on, with the file and the source", () => {
    const value = {
      name: "Frete",
      reviewBy: "2030-03-10",
      file: "src/frete.ts",
      sourceUrl: "https://www.gov.br/frete",
    };
    const later = { ...value, name: "Aluguel", reviewBy: "2030-03-11" };
    expect(overdueOn("2030-03-09", [value, later])).toEqual([]);
    expect(overdueOn("2030-03-10", [value, later])).toEqual([value]);
    expect(overdueReport([value])).toContain(
      "| Frete | 2030-03-10 | `src/frete.ts` | [página oficial](https://www.gov.br/frete) |",
    );
  });
});

describe("pagesToRepublish", () => {
  const builtOn = (day: string) => () => day;

  it("finds every payroll page in the sitemap's list", () => {
    for (const path of PAYROLL_PAGES) expect(lastmodOf(SEO_PAGES, path)).toMatch(/^\d{4}-/);
  });

  it("is empty on 31 December, whatever is on file for the next day", () => {
    expect(pagesToRepublish("2026-12-31", builtOn("2026-12-26"))).toEqual([]);
  });

  it("has all of them on 1 January, and none once they are dated", () => {
    expect(pagesToRepublish("2027-01-01", builtOn("2026-12-26"))).toEqual([...PAYROLL_PAGES]);
    expect(pagesToRepublish("2027-01-01", builtOn("2027-01-01"))).toEqual([]);
    expect(pagesToRepublish("2027-01-15", builtOn("2027-01-01"))).toEqual([]);
  });

  it("leaves out a page that changed for another reason since", () => {
    const lastmod = (path: string) => (path === "/metodologia" ? "2027-01-02" : "2026-12-26");
    expect(pagesToRepublish("2027-01-03", lastmod)).not.toContain("/metodologia");
  });
});
