import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { keyTone } from "@/components/calculator/keyTone";
import { PostRow } from "@/components/calculator/RelatedPosts";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Band } from "@/components/layout/Prose";
import { buttonVariants } from "@/components/ui/button";
import { calculators } from "@/data/calculators";
import { listBlogPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";

const DESCRIPTION =
  "Cada texto explica a conta por trás de uma calculadora do site: deduções do IRPF, despesas do autônomo, conta de luz, assinaturas e o custo de um pet.";

const posts = listBlogPosts();

/**
 * One section per calculator, in the order the calculators are listed, holding
 * the posts that explain it. A calculator with no post gets no section.
 */
const sections = calculators
  .map((calculator) => ({
    calculator,
    items: posts.filter((post) => post.calculator === calculator.slug),
  }))
  .filter((section) => section.items.length > 0);

const collectionSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": `${absoluteUrl("/blog")}#collection`,
  url: absoluteUrl("/blog"),
  name: "Blog do Calcule Brasil",
  description: DESCRIPTION,
  inLanguage: "pt-BR",
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: posts.length,
    itemListElement: posts.map((post, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/blog/${post.slug}`),
      name: post.title,
    })),
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Início", item: absoluteUrl("/") },
    { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
  ],
};

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog | Calcule Brasil" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Blog | Calcule Brasil" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absoluteUrl("/blog") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/blog") }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(collectionSchema) },
      { type: "application/ld+json", children: JSON.stringify(breadcrumbSchema) },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Blog"
        title="As contas por trás das calculadoras"
        description={DESCRIPTION}
        meta={<p>{posts.length} textos publicados até aqui.</p>}
      />

      <div className="page pt-6 lg:pt-10">
        {sections.map(({ calculator, items }) => (
          <section key={calculator.slug} className="band first:border-t-0 max-lg:gap-y-7">
            <div>
              <h2>{calculator.shortTitle}</h2>
              <p className="mt-3 text-muted-foreground">{calculator.tagline}.</p>
              <Link to={calculator.path} className={`key mt-4 ${keyTone(calculator)}`}>
                <calculator.icon aria-hidden /> Abrir a calculadora
              </Link>
            </div>
            <ul className="post-rows">
              {items.map((post) => (
                <li key={post.slug}>
                  <PostRow post={post} titleAs="h3" />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <Band title="Como este blog é escrito">
          <p>
            Cada texto aqui existe para explicar a conta que uma calculadora do site faz por baixo
            do capô. Quando uma calculadora devolve um número, a pergunta seguinte costuma ser
            &ldquo;por que esse valor?&rdquo; — e é essa pergunta que os artigos respondem, com a
            regra, a fórmula e um exemplo com valores reais.
          </p>
          <p>
            As regras tributárias e previdenciárias citadas seguem a legislação vigente no momento
            da revisão indicada em cada página, e são reescritas sempre que uma tabela muda. Faixas
            de preço e médias de mercado servem para dimensionar a ordem de grandeza da decisão, não
            como cotação: variam por região, fornecedor e época do ano.
          </p>
          <p>
            Todo o conteúdo é informativo e educativo. Ele não substitui a orientação de um
            contador, de um advogado ou do canal oficial do órgão responsável, e nenhuma estimativa
            publicada aqui deve ser tratada como valor final para fins de declaração, pagamento ou
            contrato.
          </p>
        </Band>

        <Band title="Prefere ir direto ao número?">
          <p>As calculadoras rodam no navegador, sem cadastro, com os seus próprios valores.</p>
          <p>
            <Link to="/calculadoras" className={buttonVariants()}>
              Ver todas as calculadoras <ArrowRight aria-hidden />
            </Link>
          </p>
        </Band>
      </div>
    </PageShell>
  );
}
