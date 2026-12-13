import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHeader, Prose } from "@/components/layout/PageShell";
import { FAQSection } from "@/components/calculator/FAQSection";
import { RelatedCalculators } from "@/components/calculator/RelatedCalculators";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { relatedPostsForPost } from "@/data/calculators";
import { absoluteUrl } from "@/lib/site";
import { RECEITA_FAQ_2026, getBlogPost } from "@/lib/blog";
import { MAX_DEDUCTION_EDUCATION_ANNUAL } from "@/lib/calculators/irpf-constants";
import { formatBRL } from "@/lib/format";
import { lastmodFor } from "@/lib/seo-pages";

const post = getBlogPost("deducoes-irpf-esqueca")!;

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

export const Route = createFileRoute("/blog/deducoes-irpf-esqueca")({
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
            Quem declara o IRPF pelo modelo completo pode abater diversos gastos. Muita gente
            esquece alguns deles e paga mais imposto do que deveria. Outros parecem dedutíveis e não
            são, e a Receita pode glosar o valor na malha fina e cobrar a diferença com multa.
          </p>

          <h2>As 5 Deduções Mais Ignoradas</h2>

          <h3>1. Educação Além da Faculdade</h3>
          <p>
            Limite: {formatBRL(MAX_DEDUCTION_EDUCATION_ANNUAL)} por ano para cada pessoa, você e
            cada dependente. Entram creche, pré-escola, ensino fundamental e médio, curso técnico,
            graduação, especialização, mestrado e doutorado.
          </p>

          <h3>2. Dentista, Aparelho e Prótese Dentária</h3>
          <p>
            Sem limite. Entram as consultas e o tratamento, a manutenção do aparelho ortodôntico e
            as próteses, como dentaduras, coroas e pontes. A compra do aparelho só entra quando está
            na conta emitida pelo dentista.
          </p>

          <h3>3. Medicamentos na Conta do Hospital</h3>
          <p>
            Sem limite. O remédio usado em uma internação é dedutível quando faz parte da conta do
            hospital. A lente intraocular da cirurgia de catarata segue a mesma lógica: entra quando
            está na conta do hospital ou do médico.
          </p>

          <h3>4. Psicólogo e Psiquiatra</h3>
          <p>
            Sem limite. Suas sessões são despesa médica dedutível. Recibo do profissional vale como
            comprovante.
          </p>

          <h3>5. Previdência Complementar (PGBL)</h3>
          <p>
            Até 12% do rendimento tributável do ano, uma proporção da renda e não um valor fixo,
            para quem também contribui para o INSS ou para um regime próprio de previdência. Só o
            PGBL é dedutível; o VGBL não. O abatimento reduz o imposto agora, e o resgate é
            tributado no futuro.
          </p>

          <h2>O Que Parece Dedutível e Não É</h2>
          <ul>
            <li>
              <strong>Remédio comprado em farmácia e vacina</strong>, mesmo com receita médica e
              nota fiscal.
            </li>
            <li>
              <strong>Óculos e lentes de contato.</strong> Entre os produtos, a lei só inclui
              aparelhos ortopédicos e próteses ortopédicas e dentárias.
            </li>
            <li>
              <strong>Curso de idiomas</strong>, preparatório para concurso ou vestibular, música e
              esporte.
            </li>
          </ul>
          <p>
            As regras estão no{" "}
            <a href={RECEITA_FAQ_2026} target="_blank" rel="noopener noreferrer">
              Perguntas e Respostas do IRPF 2026
            </a>
            , da Receita Federal.
          </p>

          <h2>Dica Importante: Guarde Comprovantes</h2>
          <p>
            Receita Federal pode auditar. Se não tiver nota fiscal ou recibo, a dedução pode ser
            negada. Organize seus comprovantes por categoria.
          </p>

          <h2>Use a Calculadora IRPF</h2>
          <p>
            Simule qual é o impacto dessas deduções no seu IRPF. Cada R$ 1.000 em deduções reduz o
            imposto entre R$ 75 e R$ 275, conforme a sua faixa. Para quem já tem o imposto zerado
            pela redução da Lei 15.270/2025, deduzir mais não muda nada.
          </p>
        </Prose>

        <FAQSection items={post.faqs} />
        <div className="mx-auto max-w-3xl space-y-10 px-4 pb-14 sm:px-6">
          <RelatedCalculators />
          <RelatedPosts slugs={relatedPostsForPost("deducoes-irpf-esqueca")} />
        </div>
      </article>
    </PageShell>
  );
}
