import { useEffect } from "react";

import { useLocale } from "../i18n/useLocale.js";

/** Mark `[data-reveal]` children `data-in` once they scroll into view. CSS does the motion. */
export const useReveal = (ref) => {
  const { locale } = useLocale();

  useEffect(() => {
    const els = ref.current?.querySelectorAll("[data-reveal]:not([data-in])") ?? [];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // Switching language keeps the page mounted but can replace list items (each
    // post has its own slug per language), and the new ones need observing too.
  }, [ref, locale]);
};
