import { useRef } from "react";

import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";

const Approach = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { approach } = t;

  return (
    <section ref={ref} className="section rule" aria-labelledby="approach-title">
      <div className="page split">
        <p className="kicker" data-reveal>{approach.kicker}</p>
        <div>
          <h2 id="approach-title" className="h-section" data-reveal>{approach.title}</h2>
          <ul className="mt-16 grid gap-10 md:grid-cols-3">
            {approach.items.map((item, i) => (
              <li key={item.title} data-reveal>
                <span aria-hidden="true" className="text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 font-display text-2xl uppercase leading-none">{item.title}</h3>
                <p className="mt-4 text-sm leading-7 text-muted">{item.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Approach;
