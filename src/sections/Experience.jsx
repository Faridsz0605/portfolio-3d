import { useRef } from "react";

import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";

const Experience = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { experience: exp } = t;

  return (
    <section id="experience" ref={ref} className="section rule">
      <div className="page split">
        <p className="kicker" data-reveal>{exp.kicker}</p>
        <div>
          <h2 className="h-section" data-reveal>{exp.title}</h2>

          <ol className="mt-16">
            {exp.items.map((item) => (
              <li key={item.id} data-reveal className="rule py-10">
                <article className="grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
                  <header>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted">{item.date}</p>
                    <h3 className="mt-3 font-display text-3xl uppercase leading-none">{item.title}</h3>
                    <p className="mt-4 flex items-center gap-3 text-sm">
                      {item.logo ? (
                        <img src={item.logo} alt="" width="36" height="36" loading="lazy" className="size-9 bg-white object-contain p-0.5" />
                      ) : (
                        <span aria-hidden="true" className="grid size-9 place-items-center border border-line font-display text-sm">{item.monogram}</span>
                      )}
                      <span>
                        {item.company}
                        <span className="block text-muted">{item.place}</span>
                      </span>
                    </p>
                  </header>
                  <ul className="grid gap-3 text-sm leading-7 text-muted">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex gap-3">
                        <span aria-hidden="true" className="mt-3.5 h-px w-4 flex-none bg-ink" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Experience;
