import { useLocale } from "../i18n/useLocale";

const Metrics = () => {
  const { t } = useLocale();

  return (
    <section aria-label="Metrics" className="rule">
      <div className="page">
        <dl className="grid grid-cols-2 gap-y-10 py-14 md:grid-cols-4 md:gap-x-10">
          {t.metrics.map((m) => (
            <div key={m.label}>
              <dd className="font-display text-5xl md:text-6xl">
                {m.value}
                {/* The display face draws "+" as a near-invisible hairline. */}
                <span className="font-sans text-[0.6em] font-light">{m.suffix}</span>
              </dd>
              <dt className="mt-3 max-w-[16rem] text-xs uppercase leading-5 tracking-[0.14em] text-muted">{m.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Metrics;
