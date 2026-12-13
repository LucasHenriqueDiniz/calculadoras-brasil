import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHeader, Prose } from "@/components/layout/PageShell";
import { RelatedCalculators } from "@/components/calculator/RelatedCalculators";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { relatedPostsForPost } from "@/data/calculators";
import { absoluteUrl } from "@/lib/site";
import { getBlogPost } from "@/lib/blog";
import {
  EXAMPLE_TARIFF,
  calculateApplianceConsumption,
  typicalUseOf,
} from "@/lib/calculators/electricityBill";
import { formatBRL } from "@/lib/format";
import { lastmodFor } from "@/lib/seo-pages";

const post = getBlogPost("como-economizar-conta-de-luz")!;

const kwh = (value: number) => `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} kWh`;

const SHOWER = typicalUseOf("Chuveiro elétrico");
const AC_9000 = typicalUseOf("Ar-condicionado 9.000 BTUs");
const TOP_APPLIANCES = [
  typicalUseOf("Ar-condicionado 12.000 BTUs"),
  AC_9000,
  typicalUseOf("Geladeira duplex frost free"),
  SHOWER,
  typicalUseOf("Secadora"),
  typicalUseOf("Máquina de lavar"),
];

/** What the same appliance costs in a month with other hours, at the example tariff. */
const costAt = (appliance: typeof SHOWER, hoursPerDay: number) =>
  calculateApplianceConsumption({ ...appliance, id: appliance.name, quantity: 1, hoursPerDay })
    .kwhPerMonth * EXAMPLE_TARIFF;

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: post.title,
  description: post.description,
  datePublished: post.publishedAt,
  dateModified: lastmodFor(`/blog/${post.slug}`),
  author: { "@type": "Organization", name: post.author },
};

export const Route = createFileRoute("/blog/como-economizar-conta-de-luz")({
  head: () => ({
    meta: [
      { title: `${post.title} | Calcule Brasil` },
      { name: "description", content: post.description },
      { property: "og:title", content: post.title },
      { property: "og:description", content: post.description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: absoluteUrl(`/blog/${post.slug}`) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl(`/blog/${post.slug}`) }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(articleSchema) }],
  }),
  component: BlogPost,
});

function BlogPost() {
  return (
    <PageShell>
      <article>
        <PageHeader eyebrow="Dica" title={post.title} description={post.description} />

        <Prose>
          <p>
            A conta de luz chega e assusta. Mas muitos dos custos são evitáveis. Aqui estão 10 dicas
            práticas para reduzir sua fatura.
          </p>

          <h2>Os aparelhos que mais consomem</h2>
          <table className="w-full text-sm [&_td]:py-1.5 [&_td]:pr-3 [&_th]:pr-3 [&_th]:text-left">
            <thead>
              <tr>
                <th>Aparelho</th>
                <th>Uso típico</th>
                <th>Consumo por mês</th>
                <th>Custo por mês</th>
              </tr>
            </thead>
            <tbody>
              {TOP_APPLIANCES.map((row) => (
                <tr key={row.name}>
                  <td>{row.name}</td>
                  <td>
                    {row.hoursPerDay.toLocaleString("pt-BR")} h × {row.daysPerMonth} dias
                  </td>
                  <td>{kwh(row.kwhPerMonth)}</td>
                  <td>{formatBRL(row.cost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Os valores saem da <a href="/calculadora-conta-de-luz">calculadora de conta de luz</a>,
            com uma tarifa de exemplo de {formatBRL(EXAMPLE_TARIFF)} por kWh. A geladeira entra com
            a potência média do dia, porque o compressor não fica ligado o tempo todo.
          </p>

          <h2>10 dicas de economia</h2>

          <h3>1. Reduzir tempo de banho</h3>
          <p>
            Cada 5 minutos a menos no banho diário economizam {formatBRL(costAt(SHOWER, 5 / 60))}{" "}
            por mês em um chuveiro de {SHOWER.watts.toLocaleString("pt-BR")} W.
          </p>

          <h3>2. Usar ar-condicionado com moderação</h3>
          <p>
            Um aparelho de 9.000 BTUs ligado 24 horas por dia custa {formatBRL(costAt(AC_9000, 24))}{" "}
            por mês. Ligado só 8 horas por noite, {formatBRL(AC_9000.cost)}.
          </p>

          <h3>3. Desligar aparelhos da tomada</h3>
          <p>Carregadores, TVs em standby, videogames: consomem ~5% da sua conta sem fazer nada.</p>

          <h3>4. Usar lâmpadas LED</h3>
          <p>Consome 80% menos que incandescente. Economia em 6 meses.</p>

          <h3>5. Geladeira: temperatura correta</h3>
          <p>
            Muito fria (2°C) consome 40% mais. Ideal: 4-5°C. Também mantenha limpa (gelo reduz
            eficiência).
          </p>

          <h3>6. Lavar roupa com água fria</h3>
          <p>Máquina com água quente custa 3x mais. 80% da energia é para aquecimento.</p>

          <h3>7. Usar forno/fogão ao máximo</h3>
          <p>
            Quando liga forno, aproveite para cozinhar vários pratos. Evita ligar múltiplas vezes.
          </p>

          <h3>8. Abrir geladeira com moderação</h3>
          <p>Cada abertura faz o compressor trabalhar extra. Organize para abrir menos vezes.</p>

          <h3>9. Manutenção do ar-condicionado</h3>
          <p>Filtro sujo aumenta consumo em 20%. Limpe mensalmente.</p>

          <h3>10. Usar medidor/calculadora</h3>
          <p>
            Saiba quanto cada aparelho consome.{" "}
            <a href="/calculadora-conta-de-luz">Use nossa calculadora</a> para ver o impacto exato.
          </p>

          <p>
            O preço de cada kWh depende da distribuidora que atende a sua casa. O{" "}
            <Link to="/tarifa-de-energia">ranking das tarifas de energia</Link> mostra a tarifa de
            cada uma e quanto ela mudou em 12 meses.
          </p>

          <h2>Economia esperada</h2>
          <p>
            Com essas dicas, redução de 20-40% na conta é realista. Se você paga R$ 300/mês,
            economiza R$ 60-120. Em 1 ano: R$ 720-1.440.
          </p>
        </Prose>

        <div className="mx-auto max-w-3xl space-y-10 px-4 pb-14 sm:px-6">
          <RelatedCalculators excludeSlug="conta-de-luz" />
          <RelatedPosts slugs={relatedPostsForPost("como-economizar-conta-de-luz")} />
        </div>
      </article>
    </PageShell>
  );
}
