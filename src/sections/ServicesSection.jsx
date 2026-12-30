import { useRef } from "react";
import { Link } from "react-router";

import Icon from "../components/Icon";
import { serviceIcons, serviceStages } from "../content/icons";
import { useLocale } from "../i18n/useLocale";
import { contactHref } from "../lib/contactHref";
import { flatServices } from "../lib/services";
import { toneClass } from "../lib/stages";
import { useReveal } from "../lib/useReveal";

const label = "text-xs font-semibold uppercase tracking-[0.18em]";

/** Service lines. `compact` = the home section, otherwise the /services page. */
const ServicesSection = ({ compact = false }) => {
  const { t, services, locale, path } = useLocale();
  const s = t.services;
  const ref = useRef(null);
  useReveal(ref);
  const reveal = compact ? { "data-reveal": true } : {};
  // Heading levels follow the page: this is the <h1> on /services.
  const [Title, Line, Name] = compact ? ["h2", "h3", "h4"] : ["h1", "h2", "h3"];

  return (
    <section id="services" ref={ref} className="section rule">
      <div className="page">
        <Title className="h-section" {...reveal}>{s.title}</Title>
        <p className="lede mt-6" {...reveal}>{s.intro}</p>

        {/* On the home page every service shares one row on wide screens. */}
        <div
          className={`mt-16 grid gap-14 ${compact ? "xl:grid-cols-[repeat(var(--services),minmax(0,1fr))] xl:gap-x-8 xl:gap-y-0" : ""}`}
          style={compact ? { "--services": flatServices(services).length } : undefined}
        >
          {services.lines.map((line) => (
            <div
              key={line.id}
              {...reveal}
              className={compact ? "xl:row-span-3 xl:grid xl:grid-rows-subgrid xl:[grid-column:span_var(--span)]" : undefined}
              style={compact ? { "--span": line.services.length } : undefined}
            >
              <Line className={`font-display text-3xl font-medium uppercase leading-none ${compact ? "xl:text-2xl" : ""}`}>{line.title}</Line>
              <p className="mt-2 max-w-2xl text-muted">{line.summary}</p>
              <ul className={`mt-6 grid gap-6 md:grid-cols-2 ${compact ? "xl:gap-x-8 xl:grid-cols-[repeat(var(--span),minmax(0,1fr))]" : ""}`}>
                {line.services.map((svc) => (
                  <li key={svc.id} id={svc.id} className={`panel panel-stage flex flex-col px-5 py-6 ${toneClass(serviceStages[svc.id])}`}>
                    <Icon name={serviceIcons[svc.id]} className="mb-5" />
                    <Name className="font-display text-xl font-medium uppercase">{svc.title}</Name>
                    <dl className="mt-3 grid gap-4 text-sm">
                      <div>
                        <dt className="sr-only">{s.labels.problem}</dt>
                        <dd className="leading-7 text-muted">{svc.problem}</dd>
                      </div>
                      {!compact && (
                        <>
                          <div>
                            <dt className={label}>{s.labels.deliverables}</dt>
                            <dd>
                              <ul className="mt-2 list-disc pl-5 leading-6 text-muted">
                                {svc.deliverables.map((d) => <li key={d}>{d}</li>)}
                              </ul>
                            </dd>
                          </div>
                          <div>
                            <dt className={label}>{s.labels.stack}</dt>
                            <dd className="mt-2 flex flex-wrap gap-2">
                              {svc.stack.map((x) => <span key={x} className="chip">{x}</span>)}
                            </dd>
                          </div>
                        </>
                      )}
                      <div>
                        <dt className={label}>{s.labels.engagement}</dt>
                        <dd className="mt-1 text-muted">{services.engagements[svc.engagement]}</dd>
                      </div>
                      {!compact && svc.cases.length > 0 && (
                        <div>
                          <dt className={label}>{s.labels.cases}</dt>
                          <dd className="mt-2 grid gap-1">
                            {t.work.projects.filter((p) => svc.cases.includes(p.id)).map((p) => (
                              <Link key={p.id} to={path(`/work/${p.id}`)} className="link w-fit py-1.5">{p.title}</Link>
                            ))}
                          </dd>
                        </div>
                      )}
                    </dl>
                    <Link to={contactHref(locale, svc.topic)} className="link mt-auto block w-fit pt-6">
                      {s.labels.cta}<span className="sr-only">: {svc.title}</span> →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {compact && (
          <Link to={path("/services")} className="btn-ghost mt-14">{s.labels.all}</Link>
        )}
      </div>
    </section>
  );
};

export default ServicesSection;
