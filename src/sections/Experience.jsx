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
            {exp.items.map((item, i) => (
              <li key={item.id} data-reveal className="rule">
                {/* The current role is open; the others are one tap away. */}
                <details className="group" open={i === 0}>
                  <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-start gap-x-6 py-8 [&::-webkit-details-marker]:hidden md:grid-cols-[0.8fr_1.2fr_auto]">
                    <span className="col-span-2 mb-3 text-xs uppercase tracking-[0.18em] text-muted md:col-span-1 md:mb-0 md:pt-2">{item.date}</span>
                    <span>
                      <h3 className="font-display text-3xl uppercase leading-none">{item.title}</h3>
                      <span className="mt-4 flex items-center gap-3 text-sm">
                        {item.logo ? (
                          <img src={item.logo} alt="" width="36" height="36" loading="lazy" className="size-9 bg-white object-contain p-0.5" />
                        ) : (
                          <span aria-hidden="true" className="grid size-9 place-items-center border border-line font-display text-sm">{item.monogram}</span>
                        )}
                        <span>
                          {item.company}
                          <span className="block text-muted">{item.place}</span>
                        </span>
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-2xl font-light leading-none transition-transform duration-200 group-open:rotate-45">+</span>
                  </summary>
                  <ul className="grid gap-3 pb-10 text-sm leading-7 text-muted md:ml-[40%]">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex gap-3">
                        <span aria-hidden="true" className="mt-3.5 h-px w-4 flex-none bg-ink" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Experience;
