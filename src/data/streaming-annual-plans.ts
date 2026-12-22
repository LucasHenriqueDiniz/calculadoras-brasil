/**
 * Streaming plans sold both monthly and yearly, as each service's own Brazilian
 * page priced them on 2026-12-22, for the table on /calculadora-assinaturas.
 * Transcribed by hand
 * (docs/research/2026-10-18-adsense-added-value/fetches/streaming-annual-plans-2026-12-22.md);
 * prices change, so a refresh means reading the three pages again and moving
 * the page's lastmod.
 *
 * HBO Max's prices are those of a new subscription; the page says when current
 * subscribers reach them. The link goes to its help centre, which prints both prices,
 * where the home page hides the monthly one behind a tab.
 *
 * `plan` is empty for a service with a single plan. `annual` is the year's total: Disney+ shows 12 × R$ 48,99 and 12 × R$ 33,99,
 * with "pagamento antecipado obrigatório"; Amazon and HBO Max print the total.
 */
export const STREAMING_ANNUAL_PLANS = {
  checkedAt: "2026-12-22",
  plans: [
    {
      service: "Amazon Prime",
      plan: "",
      monthly: 19.9,
      annual: 166.8,
      sourceUrl: "https://www.amazon.com.br/prime",
    },
    {
      service: "Disney+",
      plan: "Padrão",
      monthly: 49.9,
      annual: 407.88,
      sourceUrl: "https://www.disneyplus.com/pt-br",
    },
    {
      service: "Disney+",
      plan: "Premium",
      monthly: 69.9,
      annual: 587.88,
      sourceUrl: "https://www.disneyplus.com/pt-br",
    },
    {
      service: "HBO Max",
      plan: "Básico com anúncios",
      monthly: 36.9,
      annual: 334.8,
      sourceUrl: "https://help.hbomax.com/br/Answer/Detail/000002547",
    },
    {
      service: "HBO Max",
      plan: "Standard",
      monthly: 51.9,
      annual: 466.8,
      sourceUrl: "https://help.hbomax.com/br/Answer/Detail/000002547",
    },
    {
      service: "HBO Max",
      plan: "Platinum",
      monthly: 66.9,
      annual: 598.8,
      sourceUrl: "https://help.hbomax.com/br/Answer/Detail/000002547",
    },
  ],
} as const;
