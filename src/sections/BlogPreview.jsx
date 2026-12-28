import { useRef } from "react";
import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";
import { getBlogPosts } from "../lib/blog";

const BlogPreview = () => {
  const { t, locale, path } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const posts = getBlogPosts(locale).slice(0, 3);

  if (posts.length === 0) return null;

  return (
    <section ref={ref} className="section rule" aria-labelledby="blog-preview-title">
      <div className="page split">
        <p className="kicker" data-reveal>{t.blog.homeKicker}</p>
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="blog-preview-title" className="h-section" data-reveal>{t.blog.homeTitle}</h2>
            <Link to={path("/blog")} className="link text-sm" data-reveal>{t.blog.all} →</Link>
          </div>
          <ul className="mt-16">
            {posts.map((post) => (
              <li key={post.slug} data-reveal className="rule py-8">
                <p className="text-xs uppercase tracking-[0.18em] text-muted">
                  {post.displayDate} · {post.readingTime}
                </p>
                <h3 className="mt-3 font-display text-2xl uppercase leading-tight md:text-3xl">
                  <Link to={path(`/blog/${post.slug}`)} className="link decoration-transparent hover:decoration-ink">{post.title}</Link>
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{post.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default BlogPreview;
