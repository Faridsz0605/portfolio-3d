import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { layerStage, toneClass } from "../lib/stages";

/** Who he is and where to go next, beside the numbers. */
const Metrics = () => {
  const { t, path } = useLocale();
  const { hero } = t;

  return (
    <section aria-label="Metrics" className="panel border-x-0">
      <div className="page grid gap-10 py-11 lg:grid-cols-[1.2fr_2fr] lg:gap-14">
        <div>
          <p className="max-w-xl text-sm leading-7 text-muted">{hero.profile[0]}</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
            <a href={t.cv.href} download className="link w-fit">{t.cv.label}</a>
            <Link to={path("/#work")} className="link w-fit">{hero.ctaWork}</Link>
            <Link to={path("/#contact")} className="link w-fit">{hero.ctaContact}</Link>
          </div>
        </div>

        <dl className="grid grid-cols-2 content-start gap-6 sm:grid-cols-4">
          {t.metrics.map((m, i) => (
            // Reversed so the number sits on top while the label still comes first in the DOM.
            <div key={m.label} className={`flex flex-col-reverse justify-end ${toneClass(layerStage(i, t.metrics.length))}`}>
              <dt className="mt-2 text-[13px] leading-normal text-muted">{m.label}</dt>
              <dd className="font-display text-[2.875rem] leading-tight text-[var(--tone)]">
                {m.value}
                {/* The display face draws "+" as a near-invisible hairline. */}
                <span className="font-sans text-[0.6em] font-light">{m.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Metrics;
