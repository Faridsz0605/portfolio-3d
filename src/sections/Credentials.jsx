import { useRef, useState } from "react";

import Scene from "../components/Scene";
import { useLocale } from "../i18n/useLocale";
import { draw } from "../lib/scenes/cloud";
import { useReveal } from "../lib/useReveal";

const heading = "text-xs font-semibold uppercase tracking-[0.18em]";

/** Certifications, education and languages in one place. */
const Credentials = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { certifications: c, education: e } = t;
  const [lit, setLit] = useState(-1);

  return (
    <section id="certifications" ref={ref} className="section rule">
      <div className="page">
        <h2 className="h-section" data-reveal>{c.title}</h2>

        <div className="piece-split">
          <div className="w-full max-w-[27.5rem] lg:max-w-none">
            <Scene draw={draw} params={{ groups: c.groups, lit }} label={c.caption} viewBox="0 0 560 440" interactive />
            <p className="caption">{c.caption}</p>
          </div>

          <ul>
            {c.groups.map((g, i) => (
              <li
                key={g.issuer}
                data-reveal
                tabIndex={0}
                onPointerEnter={() => setLit(i)}
                onPointerLeave={() => setLit(-1)}
                onFocus={() => setLit(i)}
                onBlur={() => setLit(-1)}
                className="rule py-4"
              >
                <h3 className={`${heading} transition-colors ${i === lit ? "text-signal" : ""}`}>
                  {g.issuer} <span className="ml-2 font-normal text-muted">{g.years}</span>
                </h3>
                <ul role="list" className="commas mt-2 text-sm leading-7 text-muted">
                  {g.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>

        <div id="education" className="mt-12 scroll-mt-4">
          <h2 className="h-display text-3xl md:text-4xl" data-reveal>{e.title}</h2>
          <ul className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-3">
            {e.items.map((item) => (
              <li key={item.name} data-reveal className="rule pt-4 text-sm leading-7">
                <h3 className={heading}>{item.name}</h3>
                <p className="mt-2">{item.detail}</p>
                <p className="text-muted">{item.date}, {item.place}</p>
              </li>
            ))}
            <li data-reveal className="rule pt-4 text-sm leading-7">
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
    </section>
  );
};

export default Credentials;
