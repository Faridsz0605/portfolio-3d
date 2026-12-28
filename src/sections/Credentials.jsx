import { useRef } from "react";

import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";

const heading = "text-xs font-semibold uppercase tracking-[0.18em]";

/** Certifications, education and languages in one place. */
const Credentials = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { certifications: c, education: e } = t;

  return (
    <section id="certifications" ref={ref} className="section rule">
      <div className="page split">
        <p className="kicker" data-reveal>{c.kicker}</p>
        <div className="grid gap-16 xl:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 className="h-display text-4xl md:text-5xl" data-reveal>{c.title}</h2>
            <ul className="mt-12">
              {c.groups.map((g) => (
                <li key={g.issuer} data-reveal className="rule py-6">
                  <h3 className={heading}>
                    {g.issuer} <span className="ml-2 font-normal text-muted">{g.years}</span>
                  </h3>
                  <ul className="mt-3 grid gap-1 text-sm leading-7">
                    {g.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </div>

          <div id="education">
            <h2 className="h-display text-4xl md:text-5xl" data-reveal>{e.title}</h2>
            <ul className="mt-12">
              {e.items.map((item) => (
                <li key={item.name} data-reveal className="rule py-6 text-sm leading-7">
                  <h3 className={heading}>{item.name}</h3>
                  <p className="mt-3">{item.detail}</p>
                  <p className="text-muted">{item.date}, {item.place}</p>
                </li>
              ))}
              <li data-reveal className="rule py-6">
                <h3 className={heading}>{e.languagesTitle}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {e.languages.map((l) => (
                    <li key={l.name} className="chip">{l.name}: {l.level}</li>
                  ))}
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Credentials;
