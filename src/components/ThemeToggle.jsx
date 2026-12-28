import { useState } from "react";

import { useLocale } from "../i18n/useLocale";
import { applyTheme, readTheme } from "../lib/theme";

const ThemeToggle = () => {
  const { t } = useLocale();
  const [theme, setTheme] = useState(readTheme);
  const light = theme === "light";

  const toggle = () => {
    const next = light ? "dark" : "light";
    applyTheme(next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={light}
      aria-label={t.a11y.theme}
      className="grid size-11 place-items-center text-ink transition-opacity hover:opacity-60"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={light ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
};

export default ThemeToggle;
