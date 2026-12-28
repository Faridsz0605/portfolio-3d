import { Link, useParams } from "react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import Seo from "../components/Seo";
import { useLocale } from "../i18n/useLocale";
import { getBlogPost } from "../lib/blog";

const BlogPost = () => {
  const { slug } = useParams();
  const { t, locale, path } = useLocale();
  const b = t.blog;
  const post = getBlogPost(slug, locale);

  if (!post) {
    return (
      <section className="pt-32 pb-24">
        <Seo title={`${b.missingTitle} — ${t.name}`} path={`/blog/${slug}`} />
        <div className="page min-h-[50vh]">
          <p className="kicker">{b.missingKicker}</p>
          <h1 className="h-display text-5xl md:text-7xl">{b.missingTitle}</h1>
          <p className="lede mt-6">{b.missingText}</p>
          <Link to={path("/blog")} className="btn-ghost mt-8">{b.backToBlog}</Link>
        </div>
      </section>
    );
  }

  return (
    <article className="pt-32 pb-24">
      <Seo title={`${post.title} — ${t.name}`} description={post.description} path={`/blog/${post.slug}`} type="article" />
      <div className="page max-w-4xl">
        <Link to={path("/blog")} className="link text-sm">{b.back}</Link>
        <header className="mt-10 border-b border-line pb-10">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            {post.displayDate} · {post.readingTime}
          </p>
          <h1 className="h-display mt-4 text-4xl md:text-6xl">{post.title}</h1>
          <p className="lede mt-6">{post.description}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={b.tagsLabel}>
            {post.tags.map((tag) => <li key={tag} className="chip">{tag}</li>)}
          </ul>
        </header>
        <div className="prose-post">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
        </div>
      </div>
    </article>
  );
};

export default BlogPost;
