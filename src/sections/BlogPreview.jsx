import { useRef } from "react";
import { Link } from "react-router";

import Scene from "../components/Scene";
import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";
import { getBlogPosts } from "../lib/blog";
import { draw } from "../lib/scenes/sheets";

const NO_PARAMS = {};

const BlogPreview = () => {
  const { t, locale, path } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const posts = getBlogPosts(locale).slice(0, 3);

  if (posts.length === 0) return null;

  return (
    <section id="latest-notes" ref={ref} className="section rule" aria-labelledby="blog-preview-title">
      <div className="page grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 id="blog-preview-title" className="h-section" data-reveal>{t.blog.homeTitle}</h2>
          <ul className="mt-8">
            {posts.map((post) => (
              <li key={post.slug} data-reveal className="rule py-6">
                <p className="text-xs uppercase tracking-[0.18em] text-muted">
                  {post.displayDate} · {post.readingTime}
                </p>
                <h3 className="mt-3 font-display text-2xl uppercase leading-tight">
                  <Link to={path(`/blog/${post.slug}`)} className="link decoration-transparent hover:decoration-ink">{post.title}</Link>
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted">{post.description}</p>
              </li>
            ))}
          </ul>
          <Link to={path("/blog")} className="link inline-block text-sm" data-reveal>{t.blog.all} →</Link>
        </div>

        <div className="mx-auto w-full max-w-[27.5rem] max-lg:order-first lg:max-w-none">
          <Scene draw={draw} params={NO_PARAMS} label={t.blog.homeTitle} viewBox="0 0 560 380" />
        </div>
      </div>
    </section>
  );
};

export default BlogPreview;
