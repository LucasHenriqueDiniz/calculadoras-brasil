import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHeader, Prose } from "@/components/layout/PageShell";
import { FAQSection } from "@/components/calculator/FAQSection";
import { RelatedCalculators } from "@/components/calculator/RelatedCalculators";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { relatedPostsForPost } from "@/data/calculators";
import { Button } from "@/components/ui/button";
import { absoluteUrl } from "@/lib/site";
import { getBlogPost } from "@/lib/blog";
import { lastmodFor } from "@/lib/seo-pages";

const post = getBlogPost("investimentos-isentos-irpf")!;

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: post.faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: post.title,
  description: post.description,
  datePublished: post.publishedAt,
  dateModified: lastmodFor(`/blog/${post.slug}`),
  author: { "@type": "Organization", name: post.author },
};

export const Route = createFileRoute("/blog/investimentos-isentos-irpf")({
  head: () => ({
    meta: [
      { title: `${post.title} | Calcule Brasil` },
      { name: "description", content: post.description },
      { name: "keywords", content: post.keywords.join(", ") },
      { property: "og:title", content: post.title },
      { property: "og:description", content: post.description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: absoluteUrl(`/blog/${post.slug}`) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl(`/blog/${post.slug}`) }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(articleSchema) },
      { type: "application/ld+json", children: JSON.stringify(faqSchema) },
    ],
  }),
  component: BlogPost,
});

function BlogPost() {
  return (
    <PageShell>
      <article>
        <PageHeader
          eyebrow={`${post.category} • ${post.readingTime} min`}
          title={post.title}
          description={post.description}
        />

        <Prose>
          <p>
            Nem todo investimento paga imposto de renda. Conhecer as opções isentas ajuda a aumentar
            o rendimento líquido da sua carteira sem assumir risco extra — e ainda ajuda no
            planejamento tributário pessoal.
          </p>

          <h2>Poupança tradicional</h2>
          <p>
            <strong>Rendimento:</strong> com a Selic acima de 8,5% ao ano, 0,5% ao mês mais a TR.
            Com a Selic em 8,5% ou menos, 70% da Selic mais a TR.
          </p>
          <p>
            <strong>Vantagem:</strong> totalmente isenta de IRPF e de fácil acesso, mas rende menos
            que a maioria das alternativas de renda fixa isenta.
          </p>

          <h2>LCI — Letra de Crédito Imobiliário</h2>
          <p>
            <strong>Rendimento:</strong> geralmente 90% a 95% da taxa DI.
          </p>
          <p>
            <strong>Risco:</strong> baixo, garantido por lastro imobiliário e coberto pelo FGC até o
            limite legal.
          </p>
          <p>
            <strong>Isenção de IRPF:</strong> total para pessoa física nos títulos emitidos e
            comprados até 31 de dezembro de 2026. Os demais pagam 5% sobre o rendimento.
          </p>

          <h2>LCA — Letra de Crédito do Agronegócio</h2>
          <p>
            <strong>Rendimento:</strong> também entre 90% e 95% da taxa DI.
          </p>
          <p>
            <strong>Risco:</strong> baixo, lastreado em recebíveis do agronegócio.
          </p>
          <p>
            <strong>Isenção de IRPF:</strong> total para pessoa física nos títulos emitidos e
            comprados até 31 de dezembro de 2026. Os demais pagam 5% sobre o rendimento.
          </p>

          <h2>Debêntures incentivadas</h2>
          <p>
            <strong>Rendimento:</strong> costuma superar 100% da taxa DI em emissões de empresas de
            infraestrutura.
          </p>
          <p>
            <strong>Isenção de IRPF:</strong> total para pessoa física. A alíquota é zero (Lei
            12.431/2011, art. 2º).
          </p>
          <p>
            <strong>Risco:</strong> médio, pois depende da saúde financeira da empresa emissora.
          </p>

          <h2>O que muda em 2027: 5% de imposto em LCI, LCA, CRI, CRA e LIG</h2>
          <p>
            A{" "}
            <a
              href="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/L15588.htm"
              target="_blank"
              rel="noopener noreferrer"
            >
              Lei 15.588/2026
            </a>
            , sancionada em 15 de dezembro de 2026, cobra 5% de imposto na fonte a partir de 1º de
            janeiro de 2027. O imposto incide sobre o rendimento que a pessoa física recebe destes
            cinco títulos (art. 36):
          </p>
          <ul>
            <li>LCI, a Letra de Crédito Imobiliário;</li>
            <li>LCA, a Letra de Crédito do Agronegócio;</li>
            <li>CRI, o Certificado de Recebíveis Imobiliários;</li>
            <li>CRA, o Certificado de Recebíveis do Agronegócio;</li>
            <li>LIG, a Letra Imobiliária Garantida.</li>
          </ul>
          <p className="mt-4">
            <strong>Quem já tem o título não perde a isenção.</strong> Os títulos emitidos e
            integralizados, ou seja, já pagos pelo investidor, até 31 de dezembro de 2026 continuam
            isentos, mesmo se forem vendidos depois (art. 38). As duas datas contam: um título
            emitido em dezembro e pago pelo investidor só em janeiro já entra na regra nova.
          </p>
          <p>
            A poupança e as debêntures incentivadas não estão na lista. Os 5% ainda são menos que o
            imposto do Tesouro Direto, que vai de 15% a 22,5%.
          </p>

          <h2>Tesouro Direto: não isento, mas otimizável</h2>
          <p>
            O Tesouro Direto segue a tabela regressiva de IRPF: 22,5% para resgates em até 6 meses,
            caindo gradualmente até 15% acima de 2 anos. Quanto mais tempo você mantém o
            investimento, menor o imposto pago no resgate.
          </p>

          <Button
            asChild
            className="my-6 h-auto min-h-10 whitespace-normal py-2 text-center"
            size="lg"
          >
            <a href="/calculadora-irpf-2026">Simular impacto do IRPF nos meus investimentos</a>
          </Button>
        </Prose>

        <FAQSection items={post.faqs} />
        <div className="mx-auto max-w-3xl space-y-10 px-4 pb-14 sm:px-6">
          <RelatedCalculators excludeSlug="irpf-2026" />
          <RelatedPosts slugs={relatedPostsForPost("investimentos-isentos-irpf")} />
        </div>
      </article>
    </PageShell>
  );
}
