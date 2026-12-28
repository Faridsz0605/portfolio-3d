import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { contactHref } from "../lib/contactHref";

const Block = ({ title, children }) => (
  <section className="rule py-12">
    <div className="page split">
      <h2 className="kicker">{title}</h2>
      <div>{children}</div>
    </div>
  </section>
);

const About = () => {
  const { t, services, locale, path } = useLocale();
  const a = t.about;

  return (
    <div className="pt-32 pb-16">
      <header className="page split pb-16">
        <p className="kicker">{a.kicker}</p>
        <div>
          <h1 className="h-display text-5xl md:text-7xl">{t.name}</h1>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em]">{t.hero.eyebrow}</p>
          {t.hero.profile.map((p) => <p key={p} className="lede mt-5">{p}</p>)}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to={contactHref(locale, "general")} className="btn-primary">{t.hero.ctaContact}</Link>
            <a href={t.cv.href} download className="btn-ghost">{t.cv.label}</a>
          </div>
        </div>
      </header>

      <Block title={a.services}>
        <ul className="grid gap-8 md:grid-cols-2">
          {services.lines.map((line) => (
            <li key={line.id}>
              <h3 className="font-display text-2xl font-medium uppercase">{line.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{line.summary}</p>
              <ul className="mt-4 grid gap-2 text-sm">
                {line.services.map((s) => (
                  <li key={s.id}>
                    <Link to={path(`/services#${s.id}`)} className="link">{s.title}</Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Block>

      <Block title={a.cases}>
        <ul className="grid gap-6">
          {t.work.projects.map((p) => (
            <li key={p.id}>
              <Link to={path(`/work/${p.id}`)} className="link">{p.title}</Link>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">{p.org}. {p.result}</p>
            </li>
          ))}
        </ul>
      </Block>

      <Block title={a.experience}>
        <ul className="grid gap-4 text-sm leading-7">
          {t.experience.items.map((x) => (
            <li key={x.id}>
              {x.title} · {x.company}
              <span className="block text-muted">{x.date} · {x.place}</span>
            </li>
          ))}
        </ul>
      </Block>

      <Block title={t.education.title}>
        <ul className="grid gap-4 text-sm leading-7">
          {t.education.items.map((x) => (
            <li key={x.name}>
              {x.detail} · {x.name}
              <span className="block text-muted">{x.date} · {x.place}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label={t.education.languagesTitle}>
          {t.education.languages.map((l) => <li key={l.name} className="chip">{l.name} · {l.level}</li>)}
        </ul>
      </Block>

      <Block title={t.certifications.kicker}>
        <ul className="grid gap-6 text-sm leading-7">
          {t.certifications.groups.map((g) => (
            <li key={g.issuer}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em]">{g.issuer} · {g.years}</h3>
              <ul className="mt-2">{g.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </li>
          ))}
        </ul>
      </Block>

      <Block title={t.approach.kicker}>
        <ul className="grid gap-8 md:grid-cols-3">
          {t.approach.items.map((i) => (
            <li key={i.title}>
              <h3 className="font-display text-2xl font-medium uppercase leading-none">{i.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{i.desc}</p>
            </li>
          ))}
        </ul>
      </Block>
    </div>
  );
};

export default About;
