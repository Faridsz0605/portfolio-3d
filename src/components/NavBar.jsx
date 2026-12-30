import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";

import { stripLocale } from "../i18n/paths";
import { useLocale } from "../i18n/useLocale";
import { chatEnabled } from "../lib/chatConfig";
import { useActiveSection } from "../lib/useActiveSection";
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

  // `section` is the home page block a link stands for. The wide bar has no room
  // for stack and certifications, so with the chat they are only in the menu.
  const links = [
    ...(chatEnabled ? [{ to: path("/#hero"), section: "hero", label: t.nav.ask }] : []),
    { to: path("/#work"), section: "work", label: t.nav.work },
    { to: path("/#services"), section: "services", label: t.nav.services },
    { to: path("/#experience"), section: "experience", label: t.nav.experience },
    { to: path("/#stack"), section: "stack", label: t.nav.stack, menuOnly: chatEnabled },
    { to: path("/#certifications"), section: "certifications", label: t.nav.certifications, menuOnly: true },
    { to: path("/about"), page: "/about", label: t.nav.about },
    { to: path("/blog"), page: "/blog", section: "latest-notes", label: t.nav.blog },
    { to: path("/#contact"), section: "contact", label: t.nav.contact },
  ];
  const { pathname } = useLocation();
  const bare = stripLocale(pathname);
  // In page order, which is not quite the menu's order.
  const reading = useActiveSection(["hero", "work", "services", "experience", "stack", "certifications", "latest-notes", "contact"], bare === "/");
  const current = ({ page, section }) => (page === bare ? "page" : section && section === reading ? "true" : undefined);
  const close = () => setOpen(false);
  const linkClass = "inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-opacity hover:opacity-60";
  const mark = "border-b-2 border-transparent aria-[current]:border-signal";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-paper/90 backdrop-blur">
      <div className="page flex h-16 items-center justify-between gap-6">
        <Link to={path("/")} className={linkClass}>
          {t.name}
        </Link>

        <nav aria-label={t.a11y.mainNav} className="hidden xl:block">
          <ul className="flex items-center gap-8">
            {links.filter((l) => !l.menuOnly).map((l) => (
              <li key={l.to}>
                <Link to={l.to} aria-current={current(l)} className={`${linkClass} ${mark}`}>{l.label}</Link>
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
        <nav id="mobile-menu" aria-label={t.a11y.mainNav} className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-line bg-paper xl:hidden">
          <ul className="page py-2">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} onClick={close} aria-current={current(l)} className="block py-3 font-display text-3xl uppercase">
                  <span className={current(l) ? "border-b-2 border-signal" : undefined}>{l.label}</span>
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
