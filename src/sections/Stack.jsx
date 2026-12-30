import { useEffect, useRef, useState } from "react";

import Scene from "../components/Scene";
import { useLocale } from "../i18n/useLocale";
import { draw } from "../lib/scenes/tower";
import { useReveal } from "../lib/useReveal";
import { scrollProgress } from "../lib/useScene";

const Stack = () => {
  const { t } = useLocale();
  const ref = useRef(null);
  useReveal(ref);
  const { stack } = t;
  const count = stack.layers.length;
  const [scrolled, setScrolled] = useState(0);
  const [pointed, setPointed] = useState(null);
  const active = pointed ?? scrolled;

  // The middle of the section's way across the screen walks through the layers.
  useEffect(() => {
    const follow = () => {
      const step = Math.floor(((scrollProgress(ref.current) - 0.22) / 0.56) * count);
      setScrolled(Math.min(count - 1, Math.max(0, step)));
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    return () => window.removeEventListener("scroll", follow);
  }, [count]);

  return (
    <section id="stack" ref={ref} className="section rule">
      <div className="page">
        <h2 className="h-section" data-reveal>{stack.title}</h2>
        <p className="lede mt-6" data-reveal>{stack.intro}</p>

        <div className="piece-split">
          <ul onPointerLeave={() => setPointed(null)}>
            {stack.layers.map((layer, i) => (
              <li
                key={layer.id}
                data-reveal
                tabIndex={0}
                onPointerEnter={() => setPointed(i)}
                onFocus={() => setPointed(i)}
                onBlur={() => setPointed(null)}
                className="rule grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[1fr_1.5fr]"
              >
                <h3 className={`text-sm font-semibold transition-colors ${i === active ? "text-signal" : ""}`}>{layer.name}</h3>
                {/* role="list": Safari drops the semantics of lists without markers. */}
                <ul role="list" className="commas text-sm leading-7 text-muted">
                  {layer.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </li>
            ))}
          </ul>

          <div className="piece max-lg:order-first">
            <Scene draw={draw} params={{ layers: count, active }} label={stack.pieceLabel} viewBox="0 0 560 540" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Stack;
