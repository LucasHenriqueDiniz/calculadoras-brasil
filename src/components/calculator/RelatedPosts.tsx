import { getBlogPost, type BlogPost } from "@/lib/blog";

interface RelatedPostsProps {
  /** Blog slugs to link, in display order. Unknown slugs are skipped. */
  slugs: string[];
}

/**
 * A post as a line of a list. Blog posts are static file routes, so they carry no typed `Link` target that
 * a slug can be fed into — a plain anchor is what actually renders a crawlable
 * href here.
 */
export function PostRow({
  post,
  titleAs: Title = "span",
}: {
  post: BlogPost;
  titleAs?: "span" | "h3";
}) {
  return (
    <a href={`/blog/${post.slug}`} className="post-row">
      <Title className="post-row-title">{post.title}</Title>
      <span className="mt-1.5 block max-w-[68ch] text-muted-foreground">{post.description}</span>
      <span className="mt-1.5 block text-[0.93rem] text-muted-foreground">
        {post.readingTime} min de leitura
      </span>
    </a>
  );
}

export function RelatedPosts({ slugs }: RelatedPostsProps) {
  const posts = slugs.map(getBlogPost).filter((post): post is BlogPost => Boolean(post));

  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="related-posts-heading" className="band">
      <h2 id="related-posts-heading">Leia também</h2>
      <ul className="post-rows">
        {posts.map((post) => (
          <li key={post.slug}>
            <PostRow post={post} />
          </li>
        ))}
      </ul>
    </section>
  );
}
