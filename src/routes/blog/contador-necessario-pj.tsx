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

const post = getBlogPost("contador-necessario-pj")!;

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

export const Route = createFileRoute("/blog/contador-necessario-pj")({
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
            Ao virar PJ, uma das primeiras dúvidas é se realmente precisa contratar um contador ou
            se dá para tocar a contabilidade sozinho. A lei responde: toda empresa precisa, menos o
            MEI.
          </p>

          <h2>Quando é obrigatório</h2>
          <p>
            O Código Civil obriga a empresa a manter escrituração contábil (art. 1.179), sob a
            responsabilidade de um contabilista habilitado (art. 1.182). O regime tributário não
            muda isso:
          </p>
          <ul>
            <li>
              <strong>Lucro Real e Lucro Presumido:</strong> obrigatório.
            </li>
            <li>
              <strong>Simples Nacional:</strong> obrigatório. A empresa pode adotar uma
              contabilidade simplificada (LC 123/2006, art. 27), mas não dispensar o contador.
            </li>
            <li>
              <strong>MEI:</strong> dispensado.
            </li>
          </ul>

          <h2>Quanto custa um contador</h2>
          <ul>
            <li>
              <strong>Simples Nacional:</strong> R$ 300 a R$ 500/mês para empresas pequenas.
            </li>
            <li>
              <strong>Lucro Real:</strong> R$ 600 a R$ 1.500/mês, conforme volume de notas e
              funcionários.
            </li>
          </ul>

          <h2>O que o contador realmente faz</h2>
          <ul>
            <li>Apura e recolhe impostos (DAS, IRPJ, CSLL, ISS/ICMS conforme atividade)</li>
            <li>Prepara a declaração anual (DEFIS ou ECF)</li>
            <li>Organiza a folha de pró-labore e eventuais funcionários</li>
            <li>Orienta sobre deduções e o regime tributário mais vantajoso</li>
          </ul>

          <h2>Quando não precisa contratar</h2>
          <p>
            O MEI pode cuidar sozinho do DAS mensal e da declaração anual. Vale enquanto o
            faturamento ficar no limite: R$ 81 mil em 2026 e R$ 110 mil em 2027 (Lei Complementar
            238/2026). Passando dele, a empresa vira microempresa e o contador deixa de ser
            opcional. Nem toda atividade pode ser MEI.
          </p>

          <h2>Vale a pena o investimento?</h2>
          <p>
            Um bom contador costuma economizar mais em impostos e multas evitadas do que cobra em
            honorários. Compare pelo menos três orçamentos e pergunte exatamente o que está incluso
            antes de decidir.
          </p>

          <Button asChild className="my-6" size="lg">
            <a href="/calculadora-clt-vs-pj">Simular custo de virar PJ</a>
          </Button>
        </Prose>

        <FAQSection items={post.faqs} />
        <div className="mx-auto max-w-3xl space-y-10 px-4 pb-14 sm:px-6">
          <RelatedCalculators excludeSlug="clt-vs-pj" />
          <RelatedPosts slugs={relatedPostsForPost("contador-necessario-pj")} />
        </div>
      </article>
    </PageShell>
  );
}
