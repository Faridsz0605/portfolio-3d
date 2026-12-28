export const LOCALES = ["en", "es"];
export const DEFAULT_LOCALE = "en";
export const STORAGE_KEY = "locale";

const normalize = (pathname) => {
  const clean = pathname.replace(/\/{2,}/g, "/");
  return clean.length > 1 ? clean.replace(/\/+$/, "") : clean;
};

/** "/es/blog" -> "es"; anything else -> "en". */
export const getLocaleFromPath = (pathname) => {
  const p = normalize(pathname);
  return p === "/es" || p.startsWith("/es/") ? "es" : DEFAULT_LOCALE;
};

/** "/es/blog" -> "/blog"; "/es" -> "/". */
export const stripLocale = (pathname) => {
  const p = normalize(pathname);
  if (p === "/es") return "/";
  return p.startsWith("/es/") ? p.slice(3) : p;
};

/** localePath("/blog", "es") -> "/es/blog". Hash is preserved. */
export const localePath = (path = "/", locale = DEFAULT_LOCALE) => {
  const [pathname, hash] = path.split("#");
  const base = stripLocale(pathname.startsWith("/") ? pathname : `/${pathname}`);
  const prefixed =
    locale === "es" ? (base === "/" ? "/es" : `/es${base}`) : base;
  return hash ? `${prefixed}#${hash}` : prefixed;
};

/** Same page in another locale. */
export const switchLocalePath = (pathname, to) =>
  localePath(stripLocale(pathname), to);

/** Route patterns (relative to the locale root) for a given feature set. */
export const getRoutePaths = ({ services = false } = {}) => [
  "",
  "blog",
  "blog/:slug",
  ...(services ? ["services"] : []),
];

/** Should "/" redirect to "/es"? Only on first visit with no saved choice. */
export const shouldRedirectToSpanish = ({ pathname, saved, languages }) =>
  normalize(pathname) === "/" &&
  !saved &&
  (languages ?? []).some((l) => /^es(-|$)/i.test(l));
