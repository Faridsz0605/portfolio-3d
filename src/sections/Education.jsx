import { useRef } from "react";

import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";

const Education = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { education: e } = t;

  return (
    <section id="education" ref={ref} className="section rule">
      <div className="page split">
        <p className="kicker" data-reveal>{e.kicker}</p>
        <div>
          <h2 className="h-section" data-reveal>{e.title}</h2>
          <ul className="mt-16">
            {e.items.map((item) => (
              <li key={item.name} data-reveal className="rule grid gap-4 py-7 md:grid-cols-[0.8fr_1.2fr]">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em]">
                  {item.name}
                  <span className="mt-2 block font-normal text-muted">{item.place}</span>
                </h3>
                <p className="text-sm leading-7">
                  {item.detail}
                  <span className="block text-muted">{item.date}</span>
                </p>
              </li>
            ))}
            <li data-reveal className="rule grid gap-4 py-7 md:grid-cols-[0.8fr_1.2fr]">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em]">{e.languagesTitle}</h3>
              <ul className="flex flex-wrap gap-2">
                {e.languages.map((l) => (
                  <li key={l.name} className="chip">{l.name} · {l.level}</li>
                ))}
              </ul>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Education;
