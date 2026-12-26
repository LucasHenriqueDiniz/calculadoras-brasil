import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile, readdir, stat } from "node:fs/promises";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { linkGraph } from "../scripts/link-graph.mjs";
import { dayInBrasilia } from "../src/lib/brasilia-day.ts";
import { payrollValuesOn, yearOf } from "../src/lib/calculators/payroll-values.ts";

const HOST = "127.0.0.1";
const PORT = 4173;
const BASE_URL = `http://${HOST}:${PORT}`;
const CANONICAL_ORIGIN = "https://calculebrasil.com";
const PUBLIC_ROUTES = [
  "/",
  "/calculadoras",
  "/calculadora-custo-carro",
  "/calculadora-morar-sozinho",
  "/calculadora-conta-de-luz",
  "/calculadora-assinaturas",
  "/calculadora-custo-mudanca",
  "/calculadora-custo-pet",
  "/calculadora-irpf-2026",
  "/calculadora-salario-liquido",
  "/calculadora-inss-autonomo",
  "/calculadora-clt-vs-pj",
  "/calculadora-previdencia-complementar",
  "/calculadora-beneficios-fiscais",
  "/blog",
  "/blog/como-economizar-conta-de-luz",
  "/blog/custo-pet-anual",
  "/blog/deducoes-irpf-esqueca",
  "/blog/investimentos-isentos-irpf",
  "/blog/despesas-dedutiveis-autonomo",
  "/blog/contador-necessario-pj",
  "/tarifa-de-energia",
  "/tarifa-de-energia/cemig",
  "/tarifa-de-energia/enel-sao-paulo",
  "/tarifa-de-energia/neoenergia-coelba",
  "/tarifa-de-energia/cpfl-paulista",
  "/tarifa-de-energia/copel",
  "/tarifa-de-energia/neoenergia-pernambuco",
  "/tarifa-de-energia/light",
  "/tarifa-de-energia/enel-ceara",
  "/tarifa-de-energia/equatorial-goias",
  "/tarifa-de-energia/celesc",
  "/sobre",
  "/metodologia",
  "/privacidade",
  "/termos",
  "/contato",
];
const CALCULATOR_ROUTES = new Set(PUBLIC_ROUTES.filter((path) => path.startsWith("/calculadora-")));

function decodeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function textContent(html) {
  return decodeHtml(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

function readAttribute(html, selectorPattern, attribute) {
  const tag = html.match(selectorPattern)?.[0];
  if (!tag) return null;
  return tag.match(new RegExp(`${attribute}=["']([^"']+)["']`, "i"))?.[1] ?? null;
}

function schemaTypes(value, result = new Set()) {
  if (Array.isArray(value)) {
    for (const item of value) schemaTypes(item, result);
  } else if (value && typeof value === "object") {
    if (typeof value["@type"] === "string") result.add(value["@type"]);
    for (const nested of Object.values(value)) schemaTypes(nested, result);
  }
  return result;
}

async function waitForServer(child) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`Preview exited with code ${child.exitCode}.`);
    try {
      const response = await fetch(BASE_URL, { redirect: "manual" });
      if (response.status < 500) return;
    } catch {
      // Wait for the preview to become available.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Preview did not start within 30 seconds.");
}

const preview = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "preview", "--host", HOST, "--port", String(PORT)],
  {
    cwd: process.cwd(),
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  },
);

let previewOutput = "";
preview.stdout.on("data", (chunk) => {
  previewOutput += chunk.toString();
});
preview.stderr.on("data", (chunk) => {
  previewOutput += chunk.toString();
});

try {
  await waitForServer(preview);

  const titles = new Set();
  const internalLinks = new Map();
  const dateModifiedByPath = new Map();
  for (const path of PUBLIC_ROUTES) {
    const response = await fetch(`${BASE_URL}${path}`, {
      headers: { "user-agent": "seo-smoke-test" },
    });
    assert.equal(response.status, 200, `${path} must return HTTP 200`);

    const html = await response.text();
    const title = decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? "");
    assert.ok(title, `${path} must have a title`);
    assert.ok(!titles.has(title), `${path} must have a unique title`);
    titles.add(title);

    const description = readAttribute(
      html,
      /<meta\b[^>]*name=["']description["'][^>]*>/i,
      "content",
    );
    assert.ok(description && description.length >= 50, `${path} must have a meta description`);

    const canonical = readAttribute(html, /<link\b[^>]*rel=["']canonical["'][^>]*>/i, "href");
    assert.equal(
      canonical,
      `${CANONICAL_ORIGIN}${path}`,
      `${path} must have an absolute canonical`,
    );

    // The card a shared link shows comes from Open Graph. Without og:title and og:description
    // each app guesses them from the page, and an og:url other than the canonical points the
    // card at another URL.
    for (const property of ["og:title", "og:description"]) {
      assert.ok(
        readAttribute(
          html,
          new RegExp(`<meta\\b[^>]*property=["']${property}["'][^>]*>`, "i"),
          "content",
        ),
        `${path} must have its own ${property}`,
      );
    }
    assert.equal(
      readAttribute(html, /<meta\b[^>]*property=["']og:url["'][^>]*>/i, "content"),
      canonical,
      `${path} must have an og:url equal to its canonical`,
    );

    // adsbygoogle.js run from the server HTML can append its <ins> inside the page markup before
    // React hydrates it, and hydration fails; the root route adds it after hydration instead.
    // What Google's crawler reads in the HTML is the account meta tag.
    assert.ok(
      !/<script\b[^>]*src=["'][^"']*adsbygoogle\.js/i.test(html),
      `${path} must not load adsbygoogle.js from the server HTML`,
    );
    assert.equal(
      readAttribute(html, /<meta\b[^>]*name=["']google-adsense-account["'][^>]*>/i, "content"),
      "ca-pub-2600827684802809",
      `${path} must declare the AdSense account in the server HTML`,
    );

    internalLinks.set(
      path,
      new Set(
        [...html.matchAll(/<a\b[^>]*href=["'](\/[^"'#?]*)["']/gi)].map((match) =>
          match[1] === "/" ? "/" : match[1].replace(/\/$/, ""),
        ),
      ),
    );

    const h1Count = (html.match(/<h1\b/gi) ?? []).length;
    assert.equal(h1Count, 1, `${path} must have exactly one H1`);
    assert.ok(textContent(html).length >= 300, `${path} must carry text content in the HTML`);

    // Screen readers navigate by the heading outline, and a skipped level reads as a missing
    // section. /calculadora-conta-de-luz went from its H1 straight to an H3.
    const headingLevels = [...html.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
    for (let i = 1; i < headingLevels.length; i++) {
      assert.ok(
        headingLevels[i] <= headingLevels[i - 1] + 1,
        `${path} must not skip from H${headingLevels[i - 1]} to H${headingLevels[i]}`,
      );
    }

    // A calculator's form groups are fieldsets whose title is not a first-child legend, so each
    // one is named by aria-labelledby or a screen reader announces an unnamed group.
    for (const [fieldset] of html.matchAll(/<fieldset\b[^>]*>/gi)) {
      const labelledBy = fieldset.match(/\baria-labelledby=["']([^"']+)["']/i)?.[1];
      assert.ok(
        labelledBy && html.includes(`id="${labelledBy}"`),
        `${path} must name every fieldset by an element on the page`,
      );
    }

    const jsonLdBlocks = [
      ...html.matchAll(
        /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
      ),
    ];
    assert.ok(jsonLdBlocks.length >= 1, `${path} must carry JSON-LD`);
    const schemas = jsonLdBlocks.map((match) => JSON.parse(decodeHtml(match[1])));
    const types = schemas.reduce((all, schema) => schemaTypes(schema, all), new Set());
    assert.ok(types.has("WebSite"), `${path} must declare WebSite`);
    assert.ok(types.has("Organization"), `${path} must declare Organization`);

    if (CALCULATOR_ROUTES.has(path)) {
      assert.ok(types.has("WebApplication"), `${path} must declare WebApplication`);
      assert.ok(types.has("BreadcrumbList"), `${path} must declare BreadcrumbList`);
      assert.ok(types.has("FAQPage"), `${path} must declare FAQPage`);
    }

    // The "Revisado em" a calculator shows is its own lastmod, held to the
    // sitemap with dateModified below.
    const reviewedAt = [...html.matchAll(/<time\b[^>]*datetime=["']([^"']+)["']/gi)].map(
      (m) => m[1],
    );
    if (CALCULATOR_ROUTES.has(path)) {
      assert.ok(reviewedAt.length >= 1, `${path} must show when it was reviewed`);
    }

    // Collected for every route, not only the calculators: a page whose JSON-LD
    // contradicts its own sitemap entry is what teaches Google to ignore
    // `lastmod` altogether.
    dateModifiedByPath.set(path, [
      ...new Set([
        ...[...decodeHtml(html).matchAll(/"dateModified":"([^"]+)"/g)].map((m) => m[1]),
        ...reviewedAt,
      ]),
    ]);
  }

  // Every `dateModified` a page publishes must be the date the sitemap publishes
  // for that URL: a disagreement here is invisible on the page itself.
  const sitemapForDates = await (await fetch(`${BASE_URL}/sitemap.xml`)).text();
  const lastmodByUrl = new Map(
    [...sitemapForDates.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(
      (match) => [match[1], match[2]],
    ),
  );
  for (const [path, dates] of dateModifiedByPath) {
    for (const dateModified of dates) {
      assert.equal(
        dateModified,
        lastmodByUrl.get(`${CANONICAL_ORIGIN}${path}`),
        `${path} must publish the same dateModified and "Revisado em" as its sitemap lastmod`,
      );
    }
  }

  // A URL that only the sitemap points at is a URL Google can decline to crawl.
  const linkedFromElsewhere = new Set();
  for (const [source, hrefs] of internalLinks) {
    for (const href of hrefs) {
      if (href !== source) linkedFromElsewhere.add(href);
    }
  }
  const orphans = PUBLIC_ROUTES.filter((path) => path !== "/" && !linkedFromElsewhere.has(path));
  assert.deepEqual(
    orphans,
    [],
    `every public route must be reachable by an internal link: ${orphans.join(", ")}`,
  );

  // The footer's year is fixed at build time. If the browser's bundle carried another one, or the
  // expression that computes it, React would fail hydration on every page once the year turned.
  const copyright = textContent(await (await fetch(BASE_URL)).text()).match(
    /© \d{4} Calcule Brasil\. Todos os direitos reservados\./,
  )?.[0];
  assert.ok(copyright, "the footer must show the year of the build");
  const assetsDirectory = new URL("../dist/client/assets/", import.meta.url);
  const scripts = (await readdir(assetsDirectory)).filter((name) => name.endsWith(".js"));
  const sources = await Promise.all(
    scripts.map((name) => readFile(new URL(name, assetsDirectory), "utf8")),
  );
  assert.ok(
    sources.some((source) => source.includes(copyright)),
    `the browser bundle must carry the footer the HTML has: ${copyright}`,
  );

  // The salary table is content Google reads, so it must be in the prerendered
  // HTML rather than appear after hydration. Two figures computed by hand in
  // tests/calculators/salario-liquido.test.ts: the R$ 5.000 net and the R$ 6.000
  // withholding.
  const salaryPage = textContent(
    await (await fetch(`${BASE_URL}/calculadora-salario-liquido`)).text(),
  ).replaceAll("\u00a0", " ");
  assert.ok(
    /Quanto sobra do salário (em|com o INSS de) \d{4}, faixa a faixa/.test(salaryPage),
    "the salary table must be prerendered",
  );
  assert.ok(salaryPage.includes("R$ 4.498,50"), "the R$ 5.000 row must show its net salary");
  assert.ok(salaryPage.includes("R$ 385,11"), "the R$ 6.000 row must show its withholding");

  // The first step asks, and the only result there says it is an example. The full form and the tape
  // are folded, not gone: Google reads them from here.
  assert.ok(
    /Exemplo: bruto de R\$ 5\.000,00 ?, líquido de R\$ 4\.498,50/.test(salaryPage),
    "the net salary page must open on a result marked as an example",
  );
  for (const text of [
    "Ver todos os campos",
    "Número de dependentes",
    "Desconto INSS (7,5% a 14%)",
  ]) {
    assert.ok(salaryPage.includes(text), `the net salary page must prerender "${text}"`);
  }

  // The overtime table, with the R$ 3.000 row worked out by hand in
  // tests/calculators/extra-pay.test.ts: R$ 14,29 an hour, and R$ 220,00 left of ten.
  assert.ok(
    salaryPage.includes("Quanto vale a hora extra com a semana de 42 horas"),
    "the overtime table must be prerendered",
  );
  assert.ok(salaryPage.includes("R$ 14,29"), "the R$ 3.000 row must show its hour");
  assert.ok(salaryPage.includes("R$ 220,00"), "the R$ 3.000 row must show what overtime leaves");

  // Every payroll page is prerendered with the values in force on the day of the build. From 1
  // January until the INSS table of the year is on file, they say which one they use.
  const payrollDay = process.env.BUILD_DAY || dayInBrasilia(new Date());
  const payroll = payrollValuesOn(payrollDay);
  const wage = payroll.minimumWage.amount
    .toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    .replaceAll("\u00a0", " ");
  const isInssPending = yearOf(payroll.inss) < Number(payrollDay.slice(0, 4));
  for (const route of [
    "/calculadora-salario-liquido",
    "/calculadora-inss-autonomo",
    "/calculadora-clt-vs-pj",
    "/calculadora-beneficios-fiscais",
  ]) {
    const page = textContent(await (await fetch(`${BASE_URL}${route}`)).text());
    assert.equal(
      page.includes("A conta ainda usa"),
      isInssPending,
      `${route} must say that the INSS table is last year's only while it is (${payrollDay})`,
    );
  }
  for (const route of [
    "/calculadora-salario-liquido",
    "/calculadora-inss-autonomo",
    "/calculadora-beneficios-fiscais",
    "/calculadora-morar-sozinho",
    "/metodologia",
  ]) {
    const page = textContent(await (await fetch(`${BASE_URL}${route}`)).text());
    assert.ok(
      page.replaceAll("\u00a0", " ").includes(wage),
      `${route} must show the minimum wage of ${payrollDay}, ${wage}`,
    );
  }

  // The CLT vs PJ break-even table, prerendered with the R$ 5.000 row the module
  // tests pin through buildBreakEvenTable.
  const cltVsPjPage = textContent(
    await (await fetch(`${BASE_URL}/calculadora-clt-vs-pj`)).text(),
  ).replaceAll("\u00a0", " ");
  assert.ok(
    cltVsPjPage.includes("Quanto faturar como PJ para empatar com a CLT"),
    "the CLT vs PJ break-even table must be prerendered",
  );
  assert.ok(cltVsPjPage.includes("R$ 6.560,90"), "the R$ 5.000 row must show its break-even");

  // The IRPF regime table: the R$ 120.000 row, whose simplified tax the IRPF tests
  // derive by hand (102.360 × 27,5% − 10.904,66).
  const irpfPage = textContent(
    await (await fetch(`${BASE_URL}/calculadora-irpf-2026`)).text(),
  ).replaceAll("\u00a0", " ");
  assert.ok(
    irpfPage.includes("Quando a declaração completa compensa"),
    "the IRPF regime table must be prerendered",
  );
  assert.ok(irpfPage.includes("R$ 17.244,34"), "the R$ 120.000 row must show its simplified tax");
  assert.ok(
    irpfPage.includes("ano-calendário 2026"),
    "the IRPF page must say which tax year it models",
  );

  // The INSS plan table, with the R$ 3.500 row's 20% contribution (R$ 700,00).
  const inssPage = textContent(
    await (await fetch(`${BASE_URL}/calculadora-inss-autonomo`)).text(),
  ).replaceAll("\u00a0", " ");
  assert.ok(
    inssPage.includes("Quanto custa a mais o plano de 20%"),
    "the INSS plan table must be prerendered",
  );
  assert.ok(inssPage.includes("R$ 700,00"), "the R$ 3.500 row must show its 20% contribution");
  // The first render is what Googlebot sees. Opened on 0 months it said the estimate "aparece
  // zerada", and Google classed the page as a Soft 404 on 2026-11-05.
  assert.ok(
    !inssPage.includes("aparece zerada"),
    "the INSS page must not open on a zeroed benefit estimate",
  );
  assert.ok(
    inssPage.includes("Estimativa de benefício no plano normal R$ 2.400,00"),
    "the INSS page must open on an estimate: R$ 3.000 over 30 years is 80% of the average",
  );

  // The PGBL table, with the R$ 120.000 row's saving at a full 12% contribution.
  const pensionPage = textContent(
    await (await fetch(`${BASE_URL}/calculadora-previdencia-complementar`)).text(),
  ).replaceAll("\u00a0", " ");
  assert.ok(
    pensionPage.includes("Quanto um PGBL reduz o imposto de verdade"),
    "the PGBL table must be prerendered",
  );
  assert.ok(pensionPage.includes("R$ 2.369,63"), "the R$ 120.000 row must show its saving");

  // The benefits table: R$ 800 of meal benefit at R$ 20.000 is a R$ 1.103,45 raise
  // (800 / 0,725), the hand case in tests/calculators/beneficios-fiscais.test.ts.
  const benefitsPage = textContent(
    await (await fetch(`${BASE_URL}/calculadora-beneficios-fiscais`)).text(),
  ).replaceAll("\u00a0", " ");
  assert.ok(
    benefitsPage.includes("Quanto aumento vale um vale-refeição"),
    "the benefits table must be prerendered",
  );
  assert.ok(benefitsPage.includes("R$ 1.103,45"), "the R$ 20.000 row must show its raise");

  // The appliance table, with the two-door refrigerator at Eletrobrás's 56,9 kWh.
  const electricityPage = textContent(
    await (await fetch(`${BASE_URL}/calculadora-conta-de-luz`)).text(),
  ).replaceAll("\u00a0", " ");
  assert.ok(
    electricityPage.includes("Quanto cada aparelho gasta por mês"),
    "the appliance table must be prerendered",
  );
  assert.ok(electricityPage.includes("56,9 kWh"), "the refrigerator row must show 56,9 kWh");
  // The kWh price table: 150 kWh at the example tariff, 150 × 0,95.
  assert.ok(
    electricityPage.includes("Quanto custa o kWh em reais"),
    "the kWh price table must be prerendered",
  );
  assert.ok(electricityPage.includes("R$ 142,50"), "the 150 kWh row must cost R$ 142,50");

  for (const text of ["Ver todos os campos", "Tarifa em R$/kWh", "Consumo e custo por aparelho"]) {
    assert.ok(electricityPage.includes(text), `the electricity page must prerender "${text}"`);
  }

  // The energy article reads the same catalogue: it once gave the refrigerator 360 kWh.
  const energyArticle = textContent(
    await (await fetch(`${BASE_URL}/blog/como-economizar-conta-de-luz`)).text(),
  ).replaceAll("\u00a0", " ");
  assert.ok(
    energyArticle.includes("56,9 kWh"),
    "the energy article must give the refrigerator the calculator's 56,9 kWh",
  );
  // 5.500 W for 5 minutes a day is 13,75 kWh a month, at R$ 0,95.
  assert.ok(
    energyArticle.includes("R$ 13,06"),
    "the energy article must price 5 minutes of shower at R$ 13,06 a month",
  );

  // The fuel table, built from the dated ANP snapshot: one row per state.
  const carHtml = await (await fetch(`${BASE_URL}/calculadora-custo-carro`)).text();
  const carPage = textContent(carHtml).replaceAll("\u00a0", " ");
  assert.ok(
    carPage.includes("Etanol ou gasolina em cada estado"),
    "the fuel table must be prerendered",
  );
  assert.ok(
    carPage.includes("levantamento semanal da ANP de"),
    "the fuel table must say which ANP week it is",
  );
  const fuelTable = carHtml.slice(carHtml.indexOf("Etanol ou gasolina em cada estado"));
  const stateRows = fuelTable.slice(0, fuelTable.indexOf("</table>")).match(/<th scope="row"/g);
  assert.equal(stateRows?.length, 27, "the fuel table must have a row for each of the 27 states");

  // The capitals table: FipeZAP rent and DIEESE basket, one row per capital both cover.
  const livingHtml = await (await fetch(`${BASE_URL}/calculadora-morar-sozinho`)).text();
  const capitalsTable = livingHtml.slice(
    livingHtml.indexOf("Quanto custa morar sozinho em cada capital"),
  );
  const capitalRows = capitalsTable
    .slice(0, capitalsTable.indexOf("</table>"))
    .match(/<th scope="row"/g);
  assert.equal(
    capitalRows?.length,
    22,
    "the capitals table must have a row for each of 22 capitals",
  );
  assert.ok(
    textContent(livingHtml).replaceAll("\u00a0", " ").includes("R$ 3.553,71"),
    "São Paulo's row must show R$ 3.553,71",
  );

  // The annual-plan table: six plans, each with the month the annual one pays off.
  const subscriptionsHtml = await (await fetch(`${BASE_URL}/calculadora-assinaturas`)).text();
  const plansTable = subscriptionsHtml.slice(
    subscriptionsHtml.indexOf("a partir de quantos meses o anual compensa"),
  );
  const planRows = plansTable.slice(0, plansTable.indexOf("</table>")).match(/<th scope="row"/g);
  assert.equal(planRows?.length, 6, "the annual-plan table must have its six plans");
  assert.ok(
    textContent(subscriptionsHtml).replaceAll("\u00a0", " ").includes("8,4 meses"),
    "Amazon Prime's row must show 8,4 meses",
  );

  // The ANTT freight-floor table: six distances, 500 km on two axles at R$ 2.488,74.
  const movingHtml = await (await fetch(`${BASE_URL}/calculadora-custo-mudanca`)).text();
  const freightTable = movingHtml.slice(
    movingHtml.indexOf("Piso mínimo de frete da ANTT por distância"),
  );
  const freightRows = freightTable
    .slice(0, freightTable.indexOf("</table>"))
    .match(/<th scope="row"/g);
  assert.equal(freightRows?.length, 6, "the freight-floor table must have its six distances");
  assert.ok(
    textContent(movingHtml).replaceAll("\u00a0", " ").includes("R$ 2.488,74"),
    "500 km on two axles must show R$ 2.488,74",
  );

  // The feeding table: eight pets, the 10 kg adult dog at 177 g a day.
  const petHtml = await (await fetch(`${BASE_URL}/calculadora-custo-pet`)).text();
  const feedingTable = petHtml.slice(
    petHtml.indexOf("Quanto ração um cão ou um gato come por mês"),
  );
  const feedingRows = feedingTable
    .slice(0, feedingTable.indexOf("</table>"))
    .match(/<th scope="row"/g);
  assert.equal(feedingRows?.length, 8, "the feeding table must have its eight pets");
  assert.ok(
    textContent(petHtml).replaceAll("\u00a0", " ").includes("177 g"),
    "the 10 kg adult dog must eat 177 g a day",
  );

  // /metodologia describes every calculator; it once covered six and
  // contradicted three.
  const methodologyHtml = await (await fetch(`${BASE_URL}/metodologia`)).text();
  const methodology = textContent(methodologyHtml);
  for (const title of [
    "Salário líquido",
    "IRPF 2026",
    "INSS autônomo",
    "CLT vs PJ",
    "Previdência complementar",
    "Benefícios fiscais",
    "Custo de carro",
    "Morar sozinho",
    "Conta de luz",
    "Assinaturas",
    "Custo de mudança",
    "Custo de pet",
    "Valores que mudam por lei",
  ]) {
    assert.ok(
      methodologyHtml.includes(`>${title}</h2>`),
      `/metodologia must have a section for ${title}`,
    );
  }
  assert.ok(!methodology.includes("35% da renda"), "/metodologia must not carry the old 35% rule");

  // /sobre says how the content is produced, as the owner decided in slice 6.
  const aboutHtml = await (await fetch(`${BASE_URL}/sobre`)).text();
  const aboutPage = textContent(aboutHtml);
  assert.ok(aboutPage.includes("Como o conteúdo é feito"), "/sobre must say how content is made");
  // The author block names the publisher behind the site and links his portfolio.
  assert.ok(
    aboutHtml.includes('href="https://lucashdo.com/"'),
    "/sobre must link the author's portfolio at lucashdo.com",
  );

  // The tariff ranking is the snapshot rendered: one row per distributor, the values ANEEL
  // published, in the HTML a crawler reads rather than only after hydration.
  const tariffHtml = await (await fetch(`${BASE_URL}/tarifa-de-energia`)).text();
  const tariffRows = [...tariffHtml.matchAll(/<tr\b[^>]*data-agent="([^"]+)"/g)].map((m) => m[1]);
  // Of about 103: one whose tariff ended before ANEEL published the next is out for a while.
  assert.ok(
    tariffRows.length >= 90,
    `/tarifa-de-energia must list every distributor, got ${tariffRows.length}`,
  );
  assert.equal(
    new Set(tariffRows).size,
    tariffRows.length,
    "/tarifa-de-energia must not repeat a row",
  );
  assert.ok(
    !tariffRows.includes("Não Informado"),
    "/tarifa-de-energia must not list ANEEL's placeholder agent",
  );
  // Between two tariffs COPEL-DIS is out of the ranking, and its page still shows the last one.
  const copelRow =
    tariffHtml.match(/<tr\b[^>]*data-agent="COPEL-DIS"[\s\S]*?<\/tr>/)?.[0] ??
    (await (await fetch(`${BASE_URL}/tarifa-de-energia/copel`)).text());
  assert.ok(
    textContent(copelRow).includes("R$ 0,76802"),
    "/tarifa-de-energia must show COPEL-DIS at the tariff ANEEL set",
  );

  // D8: no two distributor pages may read the same with the names swapped. Their prose is
  // written from each distributor's own facts; with every number, name, acronym and state masked,
  // what is left must still differ between every pair.
  const distributorPaths = PUBLIC_ROUTES.filter((path) => path.startsWith("/tarifa-de-energia/"));
  const masks = [];
  const narratives = new Map();
  for (const path of distributorPaths) {
    const html = await (await fetch(`${BASE_URL}${path}`)).text();
    const agent = decodeHtml(html.match(/data-distributor="([^"]+)"/)?.[1] ?? "");
    const name = textContent(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "").replace(
      /^Tarifa de energia da /,
      "",
    );
    assert.ok(agent && name, `${path} must name its distributor`);
    masks.push(agent, name);
    const narrative = html.match(/<div\b[^>]*data-narrative[^>]*>([\s\S]*?)<\/div>/)?.[1];
    assert.ok(narrative, `${path} must carry its narrative`);
    narratives.set(path, textContent(narrative));
    // Out of the ranking means between two tariffs, and then the page must say the last one ended.
    assert.equal(
      /<article\b[^>]*data-ended-on="/.test(html),
      !tariffRows.map(decodeHtml).includes(agent),
      `${path} must say its last tariff ended exactly when the ranking leaves it out`,
    );
    const periods = (html.match(/<tr\b[^>]*data-period-start=/g) ?? []).length;
    const bills = (html.match(/<tr\b[^>]*data-kwh-level=/g) ?? []).length;
    assert.ok(periods >= 8, `${path} must show the history, got ${periods} periods`);
    assert.equal(bills, 8, `${path} must show the bill for 8 consumptions`);
  }
  const STATES =
    /\b(d[eoa]) (Acre|Alagoas|Amapá|Amazonas|Bahia|Ceará|Distrito Federal|Espírito Santo|Goiás|Maranhão|Mato Grosso do Sul|Mato Grosso|Minas Gerais|Pará|Paraíba|Paraná|Pernambuco|Piauí|Rio de Janeiro|Rio Grande do Norte|Rio Grande do Sul|Rondônia|Roraima|Santa Catarina|São Paulo|Sergipe|Tocantins)\b/g;
  const masked = new Map(
    [...narratives].map(([path, text]) => {
      let out = text.replace(STATES, "STATE");
      for (const word of [...masks].sort((a, b) => b.length - a.length)) {
        out = out.replaceAll(word, "NAME");
      }
      return [path, out.replace(/\d+/g, "#").replace(/\b[A-Z]{2}\b/g, "UF")];
    }),
  );
  for (const [a, textA] of masked) {
    for (const [b, textB] of masked) {
      if (a < b) assert.notEqual(textA, textB, `${a} and ${b} read the same once masked`);
    }
  }

  // Slice 5: the tariff pages are reached the way Google reaches pages it keeps. From the built
  // site, crawled from "/": at most two clicks deep, and linked from at least three distinct pages.
  const graph = await linkGraph(fileURLToPath(new URL("../dist/client", import.meta.url)));
  for (const row of graph.filter((r) => r.path.startsWith("/tarifa-de-energia"))) {
    assert.ok(
      row.depth !== null && row.depth <= 2,
      `${row.path} must be ≤ 2 clicks from /, is ${row.depth}`,
    );
    assert.ok(
      row.sources.length >= 3,
      `${row.path} must be linked from ≥ 3 pages, is ${row.sources.length}`,
    );
  }

  const missing = await fetch(`${BASE_URL}/route-that-does-not-exist`, { redirect: "manual" });
  assert.equal(missing.status, 404, "An unknown URL must return HTTP 404");

  // The 404 is rendered by the Worker, which public/_headers never reaches; the root route sends
  // the same security headers instead, and they must match the file's site-wide block.
  const headersFile = await readFile(new URL("../public/_headers", import.meta.url), "utf8");
  const siteWideLines = headersFile.split(/\r?\n\r?\n/)[0].split(/\r?\n/);
  assert.equal(siteWideLines[0].trim(), "/*", "public/_headers must open with its site-wide block");
  const securityHeaders = siteWideLines
    .slice(1)
    .map((line) => line.trim().split(/:\s(.*)/s))
    .filter(([name]) => name && name.toLowerCase() !== "cache-control");
  assert.ok(securityHeaders.length >= 5, "public/_headers must carry the security headers");
  for (const [name, value] of securityHeaders) {
    assert.equal(
      missing.headers.get(name),
      value,
      `The 404 must send ${name} as public/_headers does`,
    );
  }

  // `_redirects` is applied by the Workers asset server, which the Cloudflare
  // Vite plugin runs under `vite preview`, so every rule is exercised for real:
  // the source answers 301 to a route that renders, and is not itself public.
  const redirectRules = (
    await readFile(new URL("../dist/client/_redirects", import.meta.url), "utf8")
  )
    .split("\n")
    .filter((line) => line.trim() && !line.startsWith("#"))
    .map((line) => line.trim().split(/\s+/));
  assert.ok(redirectRules.length > 0, "dist/client/_redirects must carry its rules");
  for (const [source, target, status] of redirectRules) {
    assert.equal(status, "301", `${source} must redirect permanently`);
    assert.ok(!PUBLIC_ROUTES.includes(source), `${source} is redirected and must not be public`);
    assert.ok(PUBLIC_ROUTES.includes(target), `${source} must redirect to a public route`);
    const response = await fetch(`${BASE_URL}${source}`, { redirect: "manual" });
    assert.equal(response.status, 301, `${source} must answer 301`);
    assert.equal(
      new URL(response.headers.get("location") ?? "", BASE_URL).pathname,
      target,
      `${source} must redirect to ${target}`,
    );
  }

  const invalidFuel = await fetch(`${BASE_URL}/api/fuel-prices`);
  assert.equal(invalidFuel.status, 400, "The fuel API must return HTTP 400 on invalid input");

  const invalidVehicle = await fetch(`${BASE_URL}/api/vehicle-efficiency`);
  assert.equal(invalidVehicle.status, 400, "The vehicle API must return HTTP 400 on invalid input");

  const health = await fetch(`${BASE_URL}/api/health`);
  assert.equal(health.status, 200, "The health check must return HTTP 200");
  const healthPayload = await health.json();
  assert.equal(healthPayload.runtime, "cloudflare-workers");

  const states = await fetch(`${BASE_URL}/api/locations/states`);
  assert.equal(states.status, 200, "The states API must return HTTP 200");
  const statesPayload = await states.json();
  assert.equal(statesPayload.states.length, 27, "The states API must keep all 27 states");

  const sitemapResponse = await fetch(`${BASE_URL}/sitemap.xml`);
  assert.equal(sitemapResponse.status, 200, "sitemap.xml must be available");
  const sitemap = await sitemapResponse.text();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(
    locations,
    PUBLIC_ROUTES.map((path) => `${CANONICAL_ORIGIN}${path}`),
    `the sitemap must carry exactly the ${PUBLIC_ROUTES.length} canonical URLs`,
  );

  const ogPath = new URL("../public/og-image.png", import.meta.url);
  const og = await readFile(ogPath);
  const ogStats = await stat(ogPath);
  assert.equal(og.toString("ascii", 1, 4), "PNG", "The OG image must be a PNG");
  assert.equal(og.readUInt32BE(16), 1200, "The OG image must be 1200 px wide");
  assert.equal(og.readUInt32BE(20), 630, "The OG image must be 630 px tall");
  assert.ok(ogStats.size < 500_000, "The OG image must be under 500 KB");

  console.log(`SEO smoke test passed for ${PUBLIC_ROUTES.length} routes, none of them orphaned.`);
} catch (error) {
  console.error(previewOutput);
  throw error;
} finally {
  preview.kill("SIGTERM");
}
