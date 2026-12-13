import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHeader, Prose } from "@/components/layout/PageShell";
import { FAQSection } from "@/components/calculator/FAQSection";
import { RelatedCalculators } from "@/components/calculator/RelatedCalculators";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { relatedPostsForPost } from "@/data/calculators";
import { Button } from "@/components/ui/button";
import { absoluteUrl } from "@/lib/site";
import { RECEITA_FAQ_2026, getBlogPost } from "@/lib/blog";
import { MAX_DEDUCTION_EDUCATION_ANNUAL } from "@/lib/calculators/irpf-constants";
import { formatBRL } from "@/lib/format";
import { lastmodFor } from "@/lib/seo-pages";

const post = getBlogPost("despesas-dedutiveis-autonomo")!;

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

export const Route = createFileRoute("/blog/despesas-dedutiveis-autonomo")({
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
            Muitos autônomos pagam mais IRPF do que deveriam porque não descontam despesas que a lei
            permite abater. O caminho é o livro-caixa: nele entram as despesas de custeio, as que
            são necessárias para gerar a receita da atividade. Outras, comuns no dia a dia, ficam de
            fora, e descontá-las pode levar à malha fina.
          </p>

          <h2>O que entra no livro-caixa</h2>
          <ul>
            <li>
              <strong>Espaço de trabalho:</strong> aluguel, água, luz, telefone e condomínio do
              escritório ou consultório.
            </li>
            <li>
              <strong>Material de consumo:</strong> papel, tinta, produtos de limpeza e tudo o que
              se gasta com o uso.
            </li>
            <li>
              <strong>Pagamentos a terceiros:</strong> salário e encargos de empregados e serviços
              necessários à atividade.
            </li>
            <li>
              <strong>Divulgação:</strong> propaganda da sua atividade profissional.
            </li>
            <li>
              <strong>Atualização profissional:</strong> inscrição, material e viagem para
              congressos e seminários da sua especialidade, com o certificado de comparecimento, e
              livros necessários ao trabalho.
            </li>
          </ul>

          <h2>Trabalho em casa: a regra de um quinto</h2>
          <p>
            Quando o imóvel é também a sua residência e não dá para comprovar o que é da atividade,
            a Receita aceita um quinto (20%) de aluguel, energia, água, gás, condomínio, impostos do
            imóvel e telefone. A regra não considera a área: um escritório que ocupa 1/4 da casa não
            dá direito a 25% do aluguel.
          </p>

          <h2>O que não entra</h2>
          <ul>
            <li>
              <strong>Equipamentos e móveis:</strong> notebook, câmera, máquinas e ferramentas que
              duram mais de um ano são aplicação de capital. Vão para a ficha Bens e Direitos, e a
              depreciação também não é dedutível.
            </li>
            <li>
              <strong>Carro, combustível e transporte:</strong> só o representante comercial
              autônomo pode descontar, quando paga essas despesas do próprio bolso.
            </li>
            <li>
              <strong>Prestações de leasing:</strong> a lei veda a dedução.
            </li>
          </ul>

          <h2>Cursos: outra dedução, outro limite</h2>
          <p>
            Graduação, pós-graduação e curso técnico não passam pelo livro-caixa. Eles entram como
            despesa com instrução na declaração anual, até{" "}
            {formatBRL(MAX_DEDUCTION_EDUCATION_ANNUAL)} por pessoa. Curso de idiomas e preparatório
            para concurso não são dedutíveis.
          </p>

          <h2>O limite é a receita do mês</h2>
          <p>
            As despesas do livro-caixa descontam no máximo a receita do trabalho autônomo naquele
            mês. O que passar pode ser usado nos meses seguintes, até dezembro, e não vai para o ano
            seguinte.
          </p>

          <p>
            As regras estão nas perguntas 427 a 444 do{" "}
            <a href={RECEITA_FAQ_2026} target="_blank" rel="noopener noreferrer">
              Perguntas e Respostas do IRPF 2026
            </a>
            , da Receita Federal.
          </p>

          <h2>Cuidado: comprovação é obrigatória</h2>
          <p>
            A Receita Federal pode auditar suas deduções a qualquer momento. Organize recibos, notas
            fiscais e comprovantes por categoria — sem comprovante, não há dedução válida, e o
            imposto pode ser cobrado retroativamente com multa e juros.
          </p>

          <Button asChild className="my-6" size="lg">
            <a href="/calculadora-inss-autonomo">Simular meu imposto como autônomo</a>
          </Button>
        </Prose>

        <FAQSection items={post.faqs} />
        <div className="mx-auto max-w-3xl space-y-10 px-4 pb-14 sm:px-6">
          <RelatedCalculators excludeSlug="inss-autonomo" />
          <RelatedPosts slugs={relatedPostsForPost("despesas-dedutiveis-autonomo")} />
        </div>
      </article>
    </PageShell>
  );
}
