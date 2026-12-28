import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { contactHref } from "../lib/contactHref";

/** Service lines. `compact` = teaser on home, full = /services page. */
const ServicesSection = ({ compact = false }) => {
  const { t, services, locale } = useLocale();
  const s = t.services;

  return (
    <section id="services" className="section rule">
      <div className="page split">
        <p className="kicker">{s.kicker}</p>
        <div>
        <h2 className="h-section">{s.title}</h2>
        <p className="lede mt-6">{s.intro}</p>

        <div className="mt-16 grid gap-14">
          {services.lines.map((line) => (
            <div key={line.id}>
              <h3 className="font-display text-3xl uppercase leading-none">{line.title}</h3>
              <p className="mt-2 max-w-2xl text-muted">{line.summary}</p>
              <ul className="mt-6 grid gap-6 md:grid-cols-2">
                {line.services.map((svc) => (
                  <li key={svc.id} className="rule flex flex-col pt-6">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-display text-xl uppercase">{svc.title}</h4>
                      <span className="chip">{s.labels.planned}</span>
                    </div>
                    <p className="mt-3 leading-7 text-muted">{svc.summary}</p>
                    {!compact && (
                      <dl className="mt-5 grid gap-4 text-sm">
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.18em]">{s.labels.deliverables}</dt>
                          <dd>
                            <ul className="mt-2 list-disc pl-5 leading-6 text-muted">
                              {svc.deliverables.map((d) => <li key={d}>{d}</li>)}
                            </ul>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.18em]">{s.labels.stack}</dt>
                          <dd className="mt-2 flex flex-wrap gap-2">
                            {svc.stack.map((x) => <span key={x} className="chip">{x}</span>)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.18em]">{s.labels.engagement}</dt>
                          <dd className="mt-1 text-muted">{services.engagements[svc.engagement]}</dd>
                        </div>
                      </dl>
                    )}
                    <Link to={contactHref(locale, svc.topic)} className="link mt-auto inline-flex pt-6">
                      {s.labels.cta} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
