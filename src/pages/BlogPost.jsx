import { Suspense } from "react";
import { Link, useParams } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { getBlogPost } from "../lib/blog";
import { usePostBody } from "../lib/postBody";
import { flatServices } from "../lib/services";

const Body = ({ post }) => {
  const { Markdown, content } = usePostBody(`${post.lang}/${post.slug}`);
  return <Markdown>{content}</Markdown>;
};

const BlogPost = () => {
  const { slug } = useParams();
  const { t, services, locale, path } = useLocale();
  const b = t.blog;
  const post = getBlogPost(slug, locale);

  if (!post) {
    return (
      <section className="pt-32 pb-24">
        <div className="page min-h-[50vh]">
          <p className="kicker">{b.missingKicker}</p>
          <h1 className="h-display text-5xl md:text-7xl">{b.missingTitle}</h1>
          <p className="lede mt-6">{b.missingText}</p>
          <Link to={path("/blog")} className="btn-ghost mt-8">{b.backToBlog}</Link>
        </div>
      </section>
    );
  }

  const related = flatServices(services).filter((s) => post.services.includes(s.id));

  return (
    <article className="pt-32 pb-24">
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
          <Suspense fallback={<p aria-busy="true">…</p>}>
            <Body post={post} />
          </Suspense>
        </div>
        {related.length > 0 && (
          <aside className="rule mt-16 pt-8">
            <h2 className="kicker">{t.caseStudy.services}</h2>
            <ul className="mt-4 grid gap-3 text-sm">
              {related.map((s) => (
                <li key={s.id}>
                  <Link to={path(`/services#${s.id}`)} className="link">{s.title}</Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </article>
  );
};

export default BlogPost;
