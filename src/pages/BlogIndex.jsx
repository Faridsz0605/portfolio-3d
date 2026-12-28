import { Link } from "react-router";

import Seo from "../components/Seo";
import { useLocale } from "../i18n/useLocale";
import { getBlogPosts } from "../lib/blog";

const BlogIndex = () => {
  const { t, locale, path } = useLocale();
  const posts = getBlogPosts(locale);
  const b = t.blog;

  return (
    <>
      <Seo title={t.seo.blog.title} description={t.seo.blog.description} path="/blog" />
      <section className="pt-32 pb-24">
        <div className="page">
          <p className="kicker">{b.kicker}</p>
          <div className="mt-6 grid items-end gap-8 lg:grid-cols-[1fr_22rem]">
            <div>
              <h1 className="h-display text-6xl md:text-8xl">{b.title}</h1>
              <p className="lede mt-6">{b.lede}</p>
            </div>
            <aside className="rule pt-6 text-sm leading-7 text-muted">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">{b.sourceLabel}</span>
              <p className="mt-3">{b.sourceText}</p>
            </aside>
          </div>

          {posts.length === 0 ? (
            <p className="mt-16 text-muted">{b.empty}</p>
          ) : (
            <ul className="mt-16">
              {posts.map((post) => (
                <li key={post.slug}>
                  <article className="rule py-10">
                    <p className="text-xs uppercase tracking-[0.18em] text-muted">
                      {post.displayDate} · {post.readingTime}
                    </p>
                    <h2 className="mt-4 max-w-4xl font-display text-3xl uppercase leading-tight md:text-4xl">
                      <Link to={path(`/blog/${post.slug}`)} className="link decoration-transparent hover:decoration-ink">{post.title}</Link>
                    </h2>
                    <p className="mt-4 max-w-3xl leading-7 text-muted">{post.description}</p>
                    <ul className="mt-5 flex flex-wrap gap-2" aria-label={b.tagsLabel}>
                      {post.tags.map((tag) => <li key={tag} className="chip">{tag}</li>)}
                    </ul>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
};

export default BlogIndex;
