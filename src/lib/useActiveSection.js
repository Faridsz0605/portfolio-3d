import { useEffect, useState } from "react";

/** The id of the section being read: the last one past the upper part of the screen. */
export const useActiveSection = (ids, enabled) => {
  const [active, setActive] = useState(null);
  const key = ids.join(" ");

  useEffect(() => {
    if (!enabled) return undefined;
    const read = () => {
      const found = key.split(" ").map((id) => document.getElementById(id)).filter(Boolean);
      const passed = found.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.4);
      setActive(passed.at(-1)?.id ?? null);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [key, enabled]);

  return enabled ? active : null;
};
