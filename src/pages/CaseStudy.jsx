import { Link, useParams } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { getBlogPosts } from "../lib/blog";
import { contactHref } from "../lib/contactHref";
import { servicesForCase } from "../lib/services";
import NotFound from "./NotFound";

const Block = ({ title, children }) => (
  <section className="rule py-10">
    <div className="page split">
      <h2 className="kicker">{title}</h2>
      <div className="max-w-3xl text-base leading-8">{children}</div>
    </div>
  </section>
);

const List = ({ items }) => (
  <ul className="grid list-disc gap-3 pl-5">
    {items.map((x) => <li key={x}>{x}</li>)}
  </ul>
);

const CaseStudy = () => {
  const { id } = useParams();
  const { t, services, locale, path } = useLocale();
  const project = t.work.projects.find((p) => p.id === id);

  if (!project) return <NotFound />;

  const c = t.caseStudy;
  const labels = t.work.labels;
  const related = servicesForCase(services, id);
  const posts = getBlogPosts(locale).filter((post) =>
    post.services.some((s) => related.some((r) => r.id === s)),
  );

  return (
    <article className="pt-32 pb-16">
      <header className="page split pb-14">
        <div>
          <Link to={path("/#work")} className="link text-sm">{c.back}</Link>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">{project.org}</p>
          <h1 className="h-display mt-4 text-4xl md:text-6xl">{project.title}</h1>
        </div>
      </header>

      <Block title={labels.problem}>
        <p className="text-muted">{project.problem}</p>
      </Block>
      <Block title={c.role}>
        <List items={project.role} />
      </Block>
      <Block title={labels.pipeline}>
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {project.pipeline.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              {step}
              {i < project.pipeline.length - 1 && <span aria-hidden="true" className="text-muted">→</span>}
            </li>
          ))}
        </ol>
      </Block>
      {project.decisions.length > 0 && (
        <Block title={c.decisions}>
          <List items={project.decisions} />
        </Block>
      )}
      <Block title={labels.result}>
        <p>{project.result}</p>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label={labels.stack}>
          {project.stack.map((s) => <li key={s} className="chip">{s}</li>)}
        </ul>
        {project.href && (
          <a href={project.href} target="_blank" rel="noopener noreferrer" className="link mt-6 inline-block">
            {labels.view} ↗
          </a>
        )}
      </Block>
      {related.length > 0 && (
        <Block title={c.services}>
          <ul className="grid gap-3">
            {related.map((s) => (
              <li key={s.id}>
                <Link to={path(`/services#${s.id}`)} className="link">{s.title}</Link>
              </li>
            ))}
          </ul>
        </Block>
      )}
      {posts.length > 0 && (
        <Block title={c.posts}>
          <ul className="grid gap-3">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link to={path(`/blog/${post.slug}`)} className="link">{post.title}</Link>
              </li>
            ))}
          </ul>
        </Block>
      )}

      <div className="page split pt-10">
        <div />
        <div>
          <Link to={contactHref(locale, related[0]?.topic ?? "general")} className="btn-primary">{c.cta}</Link>
        </div>
      </div>
    </article>
  );
};

export default CaseStudy;
