import type { ReactNode } from "react";
import { CalculatorKey } from "@/components/calculator/CalculatorKey";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { Sheet } from "@/components/layout/Sheet";
import { getCalculator, relatedPostsForPost } from "@/data/calculators";
import type { BlogPost } from "@/lib/blog";

const CATEGORY_LABEL: Record<BlogPost["category"], string> = {
  guia: "Guia",
  dica: "Dica",
  educacao: "Educação",
  noticia: "Notícia",
  analise: "Análise",
};

interface ArticlePageProps {
  post: BlogPost;
  /** Defaults to the post's category and reading time. */
  eyebrow?: string;
  /** The article itself. */
  children: ReactNode;
  /** Its questions and the calculators it leads to, before the related posts. */
  after: ReactNode;
}

/** A blog post: the calculator it explains is a key under its title. */
export function ArticlePage({
  post,
  eyebrow = `${CATEGORY_LABEL[post.category]} • ${post.readingTime} min`,
  children,
  after,
}: ArticlePageProps) {
  const calculator = getCalculator(post.calculator);
  return (
    <PageShell>
      <article>
        <PageHeader
          eyebrow={eyebrow}
          title={post.title}
          description={post.description}
          keys={calculator ? <CalculatorKey calculator={calculator} /> : undefined}
        >
          <Sheet>
            <div className="prose">{children}</div>
          </Sheet>
        </PageHeader>
        <div className="page mt-14">
          {after}
          <RelatedPosts slugs={relatedPostsForPost(post.slug)} />
        </div>
      </article>
    </PageShell>
  );
}
