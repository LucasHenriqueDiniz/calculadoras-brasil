/**
 * Watches the figures that a law or a price list dates, so that a value nobody looked at again does
 * not go on passing for today's. .github/workflows/dated-values.yml runs it every day.
 *
 *   node scripts/dated-values.ts overdue    # prints, in Markdown, the values past their review
 *   node scripts/dated-values.ts republish  # moves the `lastmod` of pages a new value changed
 *
 * `republish` exists because the pages are prerendered. In the browser they change over at midnight
 * by themselves (`usePayrollYear`); the HTML that a search engine reads only does with a build, and
 * the commit this makes is what starts one.
 *
 * BUILD_DAY stands in for today, as in vite.config.ts.
 *
 * The fuel prices and the electricity tariffs are not here: refresh-public-data.yml renews them
 * every week, and it fails when it cannot.
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { STREAMING_ANNUAL_PLANS } from "../src/data/streaming-annual-plans.ts";
import { dayInBrasilia } from "../src/lib/brasilia-day.ts";
import { IRPF_REFERENCE_YEAR } from "../src/lib/calculators/irpf-constants.ts";
import {
  INSS_TABLES,
  MINIMUM_WAGES,
  yearOf,
  type PublishedValue,
} from "../src/lib/calculators/payroll-values.ts";
import { lastmodOf, moveLastmod } from "./move-lastmod.ts";

export interface DatedValue {
  /** In Portuguese, like the issue it ends up in. */
  name: string;
  /** From this day on, the value is only right if somebody looked at the source again. */
  reviewBy: string;
  file: string;
  sourceUrl: string;
}

const newestYear = (records: readonly PublishedValue[]) => Math.max(...records.map(yearOf));

export const DATED_VALUES: readonly DatedValue[] = [
  {
    name: "Salário mínimo",
    // The decree comes out in the last days of December.
    reviewBy: `${newestYear(MINIMUM_WAGES) + 1}-01-01`,
    file: "src/lib/calculators/payroll-values.ts",
    sourceUrl: "https://www.in.gov.br/leiturajornal",
  },
  {
    name: "Tabela do INSS",
    // The portaria waits for the INPC of December. The one of 2026 came out on 12 January.
    reviewBy: `${newestYear(INSS_TABLES) + 1}-01-15`,
    file: "src/lib/calculators/payroll-values.ts",
    sourceUrl:
      "https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal",
  },
  {
    name: "Tabela mensal do imposto de renda e redução da Lei 15.270/2025",
    // No law ends them. The Receita opens a page for each year, and that of 2027 was not up yet on
    // 2026-12-26.
    reviewBy: "2027-02-01",
    file: "src/lib/calculators/irpf-constants.ts",
    sourceUrl: "https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas",
  },
  {
    name: `Declaração anual do imposto de renda, sobre a renda de ${IRPF_REFERENCE_YEAR}`,
    // The deadline to file has passed, and the page is about a return nobody files any more.
    reviewBy: `${IRPF_REFERENCE_YEAR + 1}-06-01`,
    file: "src/lib/calculators/irpf-constants.ts",
    sourceUrl: "https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda",
  },
  {
    name: "Anexos III e V do Simples Nacional",
    // LC 214/2025 sets 2027 and 2028 alike, up to the band where the model stops.
    reviewBy: "2028-01-01",
    file: "src/lib/calculators/simples-nacional.ts",
    sourceUrl: "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm",
  },
  {
    name: "Semana de 42 horas e divisor da hora, que passa a 200",
    reviewBy: "2027-12-16",
    file: "src/lib/calculators/extra-pay.ts",
    sourceUrl: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D13173.htm",
  },
  {
    name: "Piso mínimo do frete da ANTT",
    // A new one comes out whenever diesel moves more than 5%: half a year is long for that.
    reviewBy: "2027-03-30",
    file: "src/lib/calculators/antt-freight-floor.ts",
    sourceUrl:
      "https://www.gov.br/antt/pt-br/assuntos/cargas/politica-nacional-de-pisos-minimos-de-frete",
  },
  {
    name: "Aluguel e cesta básica por capital",
    reviewBy: "2027-09-30",
    file: "src/data/capital-living-costs.ts",
    sourceUrl: "https://www.fipe.org.br/pt-br/indices/fipezap",
  },
  {
    name: "Preço dos planos de streaming",
    reviewBy: aYearAfter(STREAMING_ANNUAL_PLANS.checkedAt),
    file: "src/data/streaming-annual-plans.ts",
    sourceUrl: STREAMING_ANNUAL_PLANS.plans[0].sourceUrl,
  },
];

function aYearAfter(day: string): string {
  return `${Number(day.slice(0, 4)) + 1}${day.slice(4)}`;
}

export function overdueOn(day: string, values = DATED_VALUES): DatedValue[] {
  return values.filter((value) => value.reviewBy <= day);
}

/** Every page whose prerendered HTML has the minimum wage, the INSS table or their year in it. */
export const PAYROLL_PAGES = [
  "/",
  "/calculadora-morar-sozinho",
  "/calculadora-salario-liquido",
  "/calculadora-inss-autonomo",
  "/calculadora-clt-vs-pj",
  "/calculadora-previdencia-complementar",
  "/calculadora-beneficios-fiscais",
  "/metodologia",
] as const;

/** The pages last built before a value now in force, given each page's `lastmod`. */
export function pagesToRepublish(day: string, lastmod: (path: string) => string): string[] {
  const changes = [...MINIMUM_WAGES, ...INSS_TABLES].map(({ from }) => from);
  const lastChange = changes
    .filter((from) => from <= day)
    .sort()
    .at(-1);
  if (!lastChange) return [];
  return PAYROLL_PAGES.filter((path) => lastmod(path) < lastChange);
}

export function overdueReport(values: readonly DatedValue[]): string {
  if (values.length === 0) return "";
  return [
    "Estes valores passaram da data de revisão. O site continua usando os que estão no arquivo.",
    "",
    "| valor | revisar até | arquivo | fonte |",
    "|---|---|---|---|",
    ...values.map(
      ({ name, reviewBy, file, sourceUrl }) =>
        `| ${name} | ${reviewBy} | \`${file}\` | [página oficial](${sourceUrl}) |`,
    ),
    "",
    "O que fazer com cada um está em `.claude/skills/update-calculator/SKILL.md`. A data de revisão fica em `scripts/dated-values.ts`: a do salário mínimo e a do INSS andam sozinhas quando o ano novo entra na lista.",
  ].join("\n");
}

async function main(): Promise<void> {
  const day = process.env.BUILD_DAY || dayInBrasilia(new Date());
  const command = process.argv[2];

  if (command === "overdue") {
    const report = overdueReport(overdueOn(day));
    if (report) console.log(report);
    return;
  }
  if (command === "republish") {
    const seoPages = fileURLToPath(new URL("../src/lib/seo-pages.ts", import.meta.url));
    const source = await readFile(seoPages, "utf8");
    const paths = pagesToRepublish(day, (path) => lastmodOf(source, path));
    if (paths.length > 0) await moveLastmod(paths, day);
    console.log([`${paths.length} pages to republish`, ...paths].join("\n"));
    return;
  }
  throw new Error("usage: dated-values.ts overdue | republish");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
