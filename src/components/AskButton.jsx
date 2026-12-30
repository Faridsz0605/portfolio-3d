import { useEffect, useState } from "react";

import { useLocale } from "../i18n/useLocale";

/** The way back to the chat once it is out of sight. Not shown over the form or the footer. */
const AskButton = () => {
  const { t } = useLocale();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const blockers = ["#hero", "#contact", "footer"].map((s) => document.querySelector(s)).filter(Boolean);
    const inView = new Set(blockers.slice(0, 1)); // the page opens on the chat
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) inView[isIntersecting ? "add" : "delete"](target);
        setShown(inView.size === 0);
      },
      { rootMargin: "-64px 0px 0px 0px" }, // the fixed header covers that much
    );
    blockers.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  if (!shown) return null;

  const goToChat = () => {
    const hero = document.getElementById("hero");
    // After the last question the input is gone; the hero's button takes its place.
    (document.getElementById("ask") ?? hero.querySelector("button"))?.focus({ preventScroll: true });
    hero.scrollIntoView();
  };

  return (
    <button
      type="button"
      onClick={goToChat}
      className="fixed bottom-4 right-4 z-40 inline-flex min-h-12 items-center border border-ready bg-ready px-6 text-xs font-semibold uppercase tracking-[0.18em] text-paper md:bottom-6 md:right-6"
    >
      {t.chat.send}
    </button>
  );
};

export default AskButton;
