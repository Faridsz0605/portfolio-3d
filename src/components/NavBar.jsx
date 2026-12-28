import { useEffect, useState } from "react";
import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { chatEnabled } from "../lib/chatConfig";
import LanguageSwitch from "./LanguageSwitch";
import ThemeToggle from "./ThemeToggle";

const NavBar = () => {
  const { t, path } = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    ...(chatEnabled ? [{ to: path("/#hero"), label: t.nav.ask }] : []),
    { to: path("/#work"), label: t.nav.work },
    { to: path("/#services"), label: t.nav.services },
    { to: path("/#experience"), label: t.nav.experience },
    ...(chatEnabled ? [] : [{ to: path("/#stack"), label: t.nav.stack }]),
    { to: path("/about"), label: t.nav.about },
    { to: path("/blog"), label: t.nav.blog },
    { to: path("/#contact"), label: t.nav.contact },
  ];
  const close = () => setOpen(false);
  const linkClass = "text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-opacity hover:opacity-60";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/90 backdrop-blur">
      <div className="page flex h-16 items-center justify-between gap-6">
        <Link to={path("/")} className={linkClass}>
          {t.name}
        </Link>

        <nav aria-label={t.a11y.mainNav} className="hidden xl:block">
          <ul className="flex items-center gap-8">
            {links.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} className={linkClass}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitch />
          <ThemeToggle />
          <button
            type="button"
            className="grid size-11 place-items-center text-ink xl:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t.a11y.menuClose : t.a11y.menuOpen}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              {open ? <path d="M3 3l12 12M15 3L3 15" /> : <path d="M2 5h14M2 9h14M2 13h14" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label={t.a11y.mainNav} className="border-t border-line bg-paper xl:hidden">
          <ul className="page py-2">
            {links.map(({ to, label }) => (
              <li key={to}>
                <Link to={to} onClick={close} className="block py-4 font-display text-3xl uppercase">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
};

export default NavBar;
