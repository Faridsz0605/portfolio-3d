// Head tags for every URL. One source for the prerendered HTML, client-side
// navigation and (through getRoutes) the sitemap and feeds.
import { content } from "../i18n/content.js";
import { LOCALES, getLocaleFromPath, localePath, stripLocale } from "../i18n/paths.js";
import { getAllPosts, getBlogPost, getTranslation } from "../lib/blog.js";
import { flatServices } from "../lib/services.js";

export const SITE_URL = "https://sayagos.tech";
export const absoluteUrl = (path) => `${SITE_URL}${path}`;
export const rssPath = (lang) => (lang === "es" ? "/es/rss.xml" : "/rss.xml");

const PERSON_ID = `${SITE_URL}/#farid-sayago`;
const IMAGE = absoluteUrl("/images/og-preview.png");

/** Every indexable page, both languages. */
export const getRoutes = () => [
  ...LOCALES.flatMap((lang) =>
    [
      "/",
      "/about",
      "/services",
      "/blog",
      ...content[lang].t.work.projects.map((p) => `/work/${p.id}`),
    ].map((path) => localePath(path, lang)),
  ),
  ...getAllPosts().map((p) => localePath(`/blog/${p.slug}`, p.lang)),
];

const person = (t) => ({
  "@type": "Person",
  "@id": PERSON_ID,
  name: t.name,
  url: absoluteUrl("/"),
  jobTitle: t.role,
  description: t.seo.home.description,
  image: absoluteUrl("/images/fav.png"),
  email: t.social.find((s) => s.icon === "mail").link,
  sameAs: t.social.filter((s) => s.link.startsWith("http")).map((s) => s.link),
  knowsAbout: t.stack.layers.flatMap((l) => l.items),
  knowsLanguage: ["en", "es"],
  alumniOf: { "@type": "CollegeOrUniversity", name: t.education.items[0].name },
});

const breadcrumbs = (lang, trail) => ({
  "@type": "BreadcrumbList",
  itemListElement: [[content[lang].t.breadcrumbs.home, "/"], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: absoluteUrl(localePath(path, lang)),
  })),
});

// -> { title, description, jsonLd, type? } or null for a URL that does not exist.
const describe = (bare, lang) => {
  const { t, services } = content[lang];

  if (bare === "/") {
    const site = {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: absoluteUrl("/"),
      name: t.siteName,
      inLanguage: LOCALES,
      author: { "@id": PERSON_ID },
    };
    return { ...t.seo.home, jsonLd: [person(t), site] };
  }
  if (bare === "/about") {
    const page = { "@type": "ProfilePage", name: t.about.title, mainEntity: { "@id": PERSON_ID } };
    return { ...t.seo.about, jsonLd: [person(t), page, breadcrumbs(lang, [[t.about.title, bare]])] };
  }
  if (bare === "/services") {
    const items = flatServices(services).map((s) => ({
      "@type": "Service",
      name: s.title,
      description: s.problem,
      url: absoluteUrl(`${localePath(bare, lang)}#${s.id}`),
      provider: { "@id": PERSON_ID },
    }));
    return { ...t.seo.services, jsonLd: [person(t), ...items, breadcrumbs(lang, [[t.nav.services, bare]])] };
  }
  if (bare === "/blog") {
    return { ...t.seo.blog, jsonLd: [breadcrumbs(lang, [[t.nav.blog, bare]])] };
  }

  const [, section, id] = bare.match(/^\/(work|blog)\/([^/]+)$/) ?? [];
  if (section === "work") {
    const p = t.work.projects.find((x) => x.id === id);
    if (!p) return null;
    return {
      title: `${p.title} — ${t.seo.caseSuffix}`,
      description: p.problem,
      jsonLd: [breadcrumbs(lang, [[p.title, bare]])],
    };
  }
  if (section === "blog") {
    const post = getBlogPost(id, lang);
    if (!post) return null;
    const article = {
      "@type": "BlogPosting",
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      inLanguage: lang,
      keywords: post.tags.join(", "),
      image: IMAGE,
      mainEntityOfPage: absoluteUrl(localePath(bare, lang)),
      author: { "@type": "Person", "@id": PERSON_ID, name: t.name, url: absoluteUrl("/") },
    };
    return {
      title: `${post.title} — ${t.name}`,
      description: post.description,
      type: "article",
      post,
      jsonLd: [article, breadcrumbs(lang, [[t.nav.blog, "/blog"], [post.title, bare]])],
    };
  }
  return null;
};

export const getMeta = (pathname) => {
  const lang = getLocaleFromPath(pathname);
  const bare = stripLocale(pathname);
  const { t } = content[lang];
  const page = describe(bare, lang);

  if (!page) return { lang, t, title: t.seo.notFound.title, noindex: true, alternates: [], jsonLd: [] };

  // A post has alternates only when its translation exists; other pages always do.
  let paths = { en: localePath(bare, "en"), es: localePath(bare, "es") };
  if (page.post) {
    const other = lang === "en" ? "es" : "en";
    const translation = getTranslation(page.post, other);
    paths = translation
      ? { [lang]: localePath(bare, lang), [other]: localePath(`/blog/${translation.slug}`, other) }
      : null;
  }
  const alternates = paths
    ? [["en", paths.en], ["es", paths.es], ["x-default", paths.en]].map(([hrefLang, path]) => ({
        hrefLang,
        href: absoluteUrl(path),
      }))
    : [];

  return {
    lang,
    t,
    title: page.title,
    description: page.description,
    type: page.type ?? "website",
    canonical: absoluteUrl(localePath(bare, lang)),
    alternates,
    jsonLd: page.jsonLd,
  };
};

const escape = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const tag = (name, attrs) =>
  `<${name} data-seo ${Object.entries(attrs).map(([k, v]) => `${k}="${escape(v)}"`).join(" ")}>`;

export const renderHead = (meta) => {
  const { t, lang } = meta;
  const named = (name, content_) => tag("meta", { name, content: content_ });
  const property = (prop, content_) => tag("meta", { property: prop, content: content_ });
  const out = [`<title data-seo>${escape(meta.title)}</title>`];

  if (meta.noindex) out.push(named("robots", "noindex"));
  else {
    out.push(
      named("description", meta.description),
      tag("link", { rel: "canonical", href: meta.canonical }),
      ...meta.alternates.map((a) => tag("link", { rel: "alternate", hreflang: a.hrefLang, href: a.href })),
      property("og:title", meta.title),
      property("og:description", meta.description),
      property("og:type", meta.type),
      property("og:url", meta.canonical),
      property("og:image", IMAGE),
      property("og:image:width", "1200"),
      property("og:image:height", "630"),
      property("og:site_name", t.siteName),
      property("og:locale", t.ogLocale),
      ...(meta.alternates.length ? [property("og:locale:alternate", lang === "en" ? "es_CO" : "en_US")] : []),
      named("twitter:card", "summary_large_image"),
      named("twitter:title", meta.title),
      named("twitter:description", meta.description),
      named("twitter:image", IMAGE),
    );
  }
  out.push(tag("link", { rel: "alternate", type: "application/rss+xml", title: t.seo.blog.title, href: rssPath(lang) }));
  if (meta.jsonLd.length) {
    const json = JSON.stringify({ "@context": "https://schema.org", "@graph": meta.jsonLd }).replaceAll("<", "\\u003c");
    out.push(`<script data-seo type="application/ld+json">${json}</script>`);
  }
  return out.join("\n    ");
};

export const applyHead = (meta) => {
  document.querySelectorAll("head [data-seo]").forEach((el) => el.remove());
  document.head.insertAdjacentHTML("beforeend", renderHead(meta));
  document.documentElement.lang = meta.lang;
};
