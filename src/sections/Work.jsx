import { useRef } from "react";
import { Link } from "react-router";

import Pipeline from "../components/Pipeline";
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
      <div className="page">
        <h2 className="h-section" data-reveal>{work.title}</h2>
        <p className="lede mt-6" data-reveal>{work.intro}</p>

        <ul className="mt-16">
          {work.projects.map((p) => (
            <li key={p.id} data-reveal className="rule py-10">
              <article>
                <div className="grid gap-8 md:grid-cols-[1fr_1.7fr] md:gap-12">
                  <header>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted">{p.org}</p>
                    <h3 className="mt-3 font-display text-3xl uppercase leading-none">{p.title}</h3>
                    <Link to={path(`/work/${p.id}`)} className="link mt-5 inline-block text-sm">
                      {work.labels.caseStudy}<span className="sr-only">: {p.title}</span> →
                    </Link>
                  </header>

                  <dl className="grid content-start gap-6 text-sm leading-7 max-md:hidden">
                    <div>
                      <dt className={label}>{work.labels.problem}</dt>
                      <dd className="mt-2 text-muted">{p.problem}</dd>
                    </div>
                    <div>
                      <dt className={label}>{work.labels.result}</dt>
                      <dd className="mt-2">{p.result}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-10">
                  <Pipeline id={p.id} steps={p.pipeline} label={work.labels.pipeline} />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Work;
