import { useMemo, useRef, useState } from "react";

import Scene from "../components/Scene";
import { shortNames } from "../content/timeline";
import { useLocale } from "../i18n/useLocale";
import { draw, firstYear, roleSpans } from "../lib/scenes/timeline";
import { useReveal } from "../lib/useReveal";

/* global __BUILD_MONTH__ */

const Experience = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { experience: exp } = t;
  // The current role is open; the others are one tap away.
  const [open, setOpen] = useState(0);

  const piece = useMemo(
    () => ({
      year: firstYear(exp.items),
      roles: roleSpans(exp.items, __BUILD_MONTH__).map((span) => {
        const i = exp.items.findIndex((item) => item.id === span.id);
        return { ...span, i, name: shortNames[span.id] ?? exp.items[i].company };
      }),
    }),
    [exp],
  );

  // The <details> owns its state; its toggle event tells the drawing.
  const onToggle = (i) => (e) => {
    const isOpen = e.currentTarget.open;
    setOpen((current) => (isOpen ? i : current === i ? -1 : current));
  };
  const pick = (i) => {
    ref.current.querySelectorAll("details")[i].open = true;
  };

  return (
    <section id="experience" ref={ref} className="section rule">
      <div className="page">
        <h2 className="h-section" data-reveal>{exp.title}</h2>

        <div className="piece-split">
          <div className="piece">
            <Scene draw={draw} params={{ ...piece, open }} label={exp.pieceLabel} viewBox="0 0 560 450" onPick={pick} />
            <p className="caption">{exp.caption}</p>
          </div>

          <ol>
            {exp.items.map((item, i) => (
              <li key={item.id} data-reveal className="rule">
                <details className="group" name="role" open={i === 0} onToggle={onToggle(i)}>
                  <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-start gap-x-6 py-6 [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-muted">{item.date}</span>
                      <h3 className="font-display text-2xl uppercase leading-none transition-colors group-open:text-signal md:text-3xl">{item.title}</h3>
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
                  <ul className="grid gap-3 pb-8 text-sm leading-7 text-muted">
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
