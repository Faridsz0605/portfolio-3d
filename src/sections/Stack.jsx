import { useRef } from "react";

import { useLocale } from "../i18n/useLocale";
import { useReveal } from "../lib/useReveal";

const Stack = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { stack } = t;

  return (
    <section id="stack" ref={ref} className="section rule">
      <div className="page split">
        <p className="kicker" data-reveal>{stack.kicker}</p>
        <div>
          <h2 className="h-section" data-reveal>{stack.title}</h2>
          <p className="lede mt-6" data-reveal>{stack.intro}</p>

          <ul className="mt-16">
            {stack.layers.map((layer, i) => (
              <li key={layer.id} data-reveal className="rule grid gap-4 py-7 md:grid-cols-[0.8fr_1.2fr]">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em]">
                  <span className="mr-3 text-muted">{String(i + 1).padStart(2, "0")}</span>
                  {layer.name}
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {layer.items.map((item) => <li key={item} className="chip">{item}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default Stack;
