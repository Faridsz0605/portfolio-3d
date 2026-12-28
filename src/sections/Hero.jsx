import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";

const Hero = () => {
  const { t, path } = useLocale();
  const { hero } = t;
  const [first, ...rest] = t.name.split(" ");

  return (
    <section id="hero" className="flex min-h-[100svh] items-end pt-28 pb-16 md:pb-24">
      <div className="page grid gap-14 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-end lg:gap-20">
        <div className="order-2 lg:order-1">
          <p className="kicker">{hero.eyebrow}</p>
          {hero.profile.map((p) => (
            <p key={p} className="mt-5 text-sm leading-7 text-muted">{p}</p>
          ))}
          <a href={t.cv.href} download className="link mt-6 inline-block text-sm font-semibold">
            {t.cv.label}
          </a>
        </div>

        <div className="order-1 lg:order-2">
          <h1 className="h-display text-[clamp(3.5rem,13vw,9.5rem)]">
            {first}
            <br />
            {rest.join(" ")}
          </h1>
          <p className="mt-8 max-w-2xl text-xs font-semibold uppercase leading-6 tracking-[0.2em]">{hero.tagline}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to={path("/#work")} className="btn-primary">{hero.ctaWork}</Link>
            <Link to={path("/#contact")} className="btn-ghost">{hero.ctaContact}</Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
