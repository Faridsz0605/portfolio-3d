import { Link, useLocation, useParams } from "react-router";

import { useLocale } from "../i18n/useLocale";
import { STORAGE_KEY, localePath, stripLocale } from "../i18n/paths";
import { getAllPosts, getTranslation } from "../lib/blog";
import { useHydrated } from "../lib/useHydrated";

const LABEL = { en: "EN", es: "ES" };
const NAME = { en: "English", es: "Español" };

/** Target URL for the same page in another locale. Blog posts follow their translation. */
const useTarget = (to) => {
  const { pathname, search } = useLocation();
  const { slug } = useParams();
  const hydrated = useHydrated(); // the static HTML has no query string
  const { locale } = useLocale();

  const bare = stripLocale(pathname);
  if (slug && bare.startsWith("/blog/")) {
    const post = getAllPosts().find((p) => p.slug === slug && p.lang === locale);
    const alt = post && getTranslation(post, to);
    return alt ? localePath(`/blog/${alt.slug}`, to) : localePath("/blog", to);
  }
  return `${localePath(bare, to)}${hydrated ? search : ""}`;
};

const Option = ({ to, current }) => {
  const href = useTarget(to);
  const active = to === current;

  return (
    <Link
      to={href}
      hrefLang={to}
      lang={to}
      aria-current={active ? "true" : undefined}
      aria-label={`${LABEL[to]}, ${NAME[to]}`}
      onClick={() => localStorage.setItem(STORAGE_KEY, to)}
      className={`inline-flex min-h-11 items-center px-2.5 text-xs font-semibold tracking-[0.18em] transition-colors ${
        active ? "text-ink underline underline-offset-[6px]" : "text-muted hover:text-ink"
      }`}
    >
      {LABEL[to]}
    </Link>
  );
};

const LanguageSwitch = () => {
  const { locale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t.a11y.language}
      className="flex items-center"
    >
      <Option to="en" current={locale} />
      <Option to="es" current={locale} />
    </div>
  );
};

export default LanguageSwitch;
