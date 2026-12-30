import { Suspense, useEffect, useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";

import { content } from "../i18n/content";
import { LocaleContext } from "../i18n/context";
import {
  STORAGE_KEY,
  localePath,
  shouldRedirectToSpanish,
} from "../i18n/paths";
import { applyHead, getMeta } from "../seo/meta";
import FlowBackground from "./FlowBackground";
import Footer from "./Footer";
import NavBar from "./NavBar";
import Social from "./Social";
import ScrollManager from "./ScrollManager";

const LocaleLayout = ({ locale }) => {
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const value = useMemo(() => ({ locale, ...content[locale] }), [locale]);

  // The prerendered HTML already has these; this keeps them right after client navigation.
  useEffect(() => {
    applyHead(getMeta(pathname));
  }, [pathname]);

  // First visit to "/" with a Spanish browser and no saved choice -> /es.
  useEffect(() => {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      saved = "en"; // storage blocked: do not redirect
    }
    if (
      shouldRedirectToSpanish({ pathname, saved, languages: navigator.languages })
    ) {
      localStorage.setItem(STORAGE_KEY, "es");
      navigate(`${localePath("/", "es")}${search}${hash}`, { replace: true });
    }
  }, [pathname, search, hash, navigate]);

  return (
    <LocaleContext.Provider value={value}>
      <FlowBackground />
      <ScrollManager />
      <a
        href="#main"
        className="sr-only z-[60] bg-ink px-5 py-3 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {value.t.a11y.skip}
      </a>
      <NavBar />
      <aside className="fixed left-5 top-24 z-40 hidden flex-col items-center lg:flex">
        <Social className="flex flex-col" />
        <span aria-hidden="true" className="mt-4 h-24 w-px bg-ink" />
      </aside>
      <main id="main">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </LocaleContext.Provider>
  );
};

export default LocaleLayout;
