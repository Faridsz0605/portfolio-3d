import { useEffect } from "react";

/** Mark `[data-reveal]` children `data-in` once they scroll into view. CSS does the motion. */
export const useReveal = (ref) => {
  useEffect(() => {
    const els = ref.current?.querySelectorAll("[data-reveal]") ?? [];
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
  }, [ref]);
};
