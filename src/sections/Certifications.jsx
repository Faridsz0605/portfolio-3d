import { useRef } from "react";

import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";

const Certifications = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { certifications: c } = t;

  return (
    <section id="certifications" ref={ref} className="section rule">
      <div className="page split">
        <p className="kicker" data-reveal>{c.kicker}</p>
        <div>
          <h2 className="h-section" data-reveal>{c.title}</h2>
          <ul className="mt-16">
            {c.groups.map((g) => (
              <li key={g.issuer} data-reveal className="rule grid gap-4 py-7 md:grid-cols-[0.8fr_1.2fr]">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em]">
                  {g.issuer}
                  <span className="mt-2 block font-normal text-muted">{g.years}</span>
                </h3>
                <ul className="grid gap-2 text-sm leading-7">
                  {g.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Certifications;
