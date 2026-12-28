import { parseMarkdown } from "./frontmatter.js";

const toSlug = (path) => path.split("/").pop().replace(/\.md$/, "");

const normalizeTags = (tags) => {
  if (Array.isArray(tags)) return tags;
  if (typeof tags === "string") {
    return tags.split(",").map((t) => t.trim()).filter(Boolean);
  }
  return [];
};

const READ_LABEL = { en: (m) => `${m} min read`, es: (m) => `${m} min de lectura` };

const readingTime = (content, lang) => {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return READ_LABEL[lang](minutes);
};

export const formatDate = (date, locale) => {
  if (!date) return "";
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
};

/** files: { [path]: rawMarkdown } -> published posts, newest first. */
export const buildPosts = (files) =>
  Object.entries(files)
    .map(([path, raw]) => {
      const { data, content } = parseMarkdown(raw);
      const slug = data.slug || toSlug(path);
      const lang = data.lang === "es" ? "es" : "en";
      return {
        slug,
        lang,
        translationOf: data.translationOf || null,
        title: data.title || slug.replaceAll("-", " "),
        description: data.description || "",
        date: data.date || "",
        displayDate: formatDate(data.date, lang),
        tags: normalizeTags(data.tags),
        services: normalizeTags(data.services), // service ids the post relates to
        published: data.published === true, // opt-in: drafts stay private by default
        readingTime: data.readingTime || readingTime(content, lang),
        // The page renders the title as its <h1>, so drop a leading one from the body.
        content: content.replace(/^#\s.*(\r?\n)+/, ""),
      };
    })
    .filter((post) => post.published)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

export const filterByLang = (posts, lang) =>
  posts.filter((post) => post.lang === lang);

export const findPost = (posts, slug, lang) =>
  posts.find((post) => post.slug === slug && post.lang === lang);

/** Slug of the same article in another language, if one exists. */
export const findTranslation = (posts, post, toLang) =>
  posts.find(
    (p) =>
      p.lang === toLang &&
      (p.translationOf === post.slug || post.translationOf === p.slug),
  );
