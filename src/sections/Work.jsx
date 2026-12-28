import { useRef } from "react";
import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";

const Work = () => {
  const { t, path } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { work } = t;
  const label = "text-xs font-semibold uppercase tracking-[0.18em] text-ink";

  return (
    <section id="work" ref={ref} className="section rule">
      <div className="page split">
        <p className="kicker" data-reveal>{work.kicker}</p>
        <div>
          <h2 className="h-section" data-reveal>{work.title}</h2>
          <p className="lede mt-6" data-reveal>{work.intro}</p>

          <ul className="mt-16">
            {work.projects.map((p, i) => (
              <li key={p.id} data-reveal className="rule py-10">
                <article className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
                  <header>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted">
                      {String(i + 1).padStart(2, "0")} · {p.org}
                    </p>
                    <h3 className="mt-3 font-display text-3xl uppercase leading-none">{p.title}</h3>
                    <Link to={path(`/work/${p.id}`)} className="link mt-5 inline-block text-sm">
                      {work.labels.caseStudy}<span className="sr-only">: {p.title}</span> →
                    </Link>
                  </header>

                  <dl className="grid gap-6 text-sm leading-7">
                    <div>
                      <dt className={label}>{work.labels.problem}</dt>
                      <dd className="mt-2 text-muted">{p.problem}</dd>
                    </div>
                    <div>
                      <dt className={label}>{work.labels.pipeline}</dt>
                      <dd className="mt-2">
                        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          {p.pipeline.map((step, k) => (
                            <li key={step} className="flex items-center gap-2">
                              {step}
                              {k < p.pipeline.length - 1 && <span aria-hidden="true" className="text-muted">→</span>}
                            </li>
                          ))}
                        </ol>
                      </dd>
                    </div>
                    <div>
                      <dt className={label}>{work.labels.result}</dt>
                      <dd className="mt-2">{p.result}</dd>
                    </div>
                    <div>
                      <dt className="sr-only">{work.labels.stack}</dt>
                      <dd className="flex flex-wrap gap-2">
                        {p.stack.map((s) => <span key={s} className="chip">{s}</span>)}
                      </dd>
                    </div>
                    {p.href && (
                      <div>
                        <a href={p.href} target="_blank" rel="noopener noreferrer" className="link">
                          {work.labels.view} ↗
                        </a>
                      </div>
                    )}
                  </dl>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Work;
