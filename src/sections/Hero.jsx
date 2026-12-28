import { useSyncExternalStore } from "react";
import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { chatEnabled } from "../lib/chatConfig";
import { getServerTurns, getTurns, subscribe } from "../lib/chatStore";
import Ask from "./Ask";

const Hero = () => {
  const { t, locale, path } = useLocale();
  const { hero, chat } = t;
  // Once a conversation starts, the headline steps back and leaves it the room.
  const talking = useSyncExternalStore(subscribe, () => getTurns(locale).length > 0, () => getServerTurns().length > 0);

  return (
    <section id="hero" className="flex min-h-[100svh] items-center pt-28 pb-16">
      <div className="page grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
        <div className="order-2 lg:order-1 lg:self-end">
          <p className="max-w-xl text-sm leading-7 text-muted">{hero.profile[0]}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold lg:flex-col">
            <a href={t.cv.href} download className="link w-fit">{t.cv.label}</a>
            <Link to={path("/#work")} className="link w-fit">{hero.ctaWork}</Link>
            <Link to={path("/#contact")} className="link w-fit">{hero.ctaContact}</Link>
          </div>
        </div>

        <div className="order-1 min-w-0 lg:order-2">
          <h1>
            {chatEnabled && (
              <span className="mb-5 block text-xs font-semibold uppercase leading-6 tracking-[0.2em]">
                {t.name}, {t.role}
              </span>
            )}
            <span
              className={`h-display block text-balance ${
                chatEnabled
                  ? talking
                    ? "text-3xl md:text-4xl"
                    : "text-[clamp(2rem,10vw,2.5rem)] !leading-[1.02] md:text-[clamp(2.5rem,7vw,5.5rem)]"
                  : "text-[clamp(3.5rem,11vw,8.5rem)]"
              }`}
            >
              {chatEnabled ? chat.headline : t.name}
            </span>
          </h1>
          {!chatEnabled && <p className="mt-6 max-w-2xl text-xs font-semibold uppercase leading-6 tracking-[0.2em]">{hero.tagline}</p>}
          <Ask />
        </div>
      </div>
    </section>
  );
};

export default Hero;
