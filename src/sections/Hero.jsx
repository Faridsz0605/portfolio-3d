import { useSyncExternalStore } from "react";

import Plate from "../components/Plate";
import { useLocale } from "../i18n/useLocale";
import { chatEnabled } from "../lib/chatConfig";
import { getServerTurns, getTurns, subscribe } from "../lib/chatStore";
import { plateState } from "../lib/plate";
import Ask from "./Ask";

const Hero = () => {
  const { t, locale } = useLocale();
  const { hero, chat } = t;
  const turns = useSyncExternalStore(subscribe, () => getTurns(locale), getServerTurns);
  // Once a conversation starts, the headline steps back and leaves it the room.
  const talking = turns.length > 0;

  return (
    <section id="hero" className="pt-28 pb-14 md:pt-36">
      <div className="page grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-14">
        <div>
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
                    : "text-[clamp(2rem,10vw,2.5rem)] !leading-[1.02] md:text-[clamp(2.5rem,5.3vw,4.375rem)]"
                  : "text-[clamp(3.5rem,11vw,7rem)] lg:text-[clamp(3.5rem,8vw,7rem)]"
              }`}
            >
              {chatEnabled ? chat.headline : t.name}
            </span>
          </h1>
          {!chatEnabled && <p className="mt-6 max-w-2xl text-xs font-semibold uppercase leading-6 tracking-[0.2em]">{hero.tagline}</p>}
          <Ask />
        </div>

        <div className="max-w-[25rem] lg:max-w-none">
          <Plate state={plateState(turns)} copy={hero.plate} />
        </div>
      </div>
    </section>
  );
};

export default Hero;
