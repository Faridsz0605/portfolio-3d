// sitemap.xml, RSS, llms*.txt and the chat agent's public index, generated from the same content as the pages.
import { loaders } from "virtual:posts";

import { content } from "../i18n/content.js";
import { LOCALES, localePath } from "../i18n/paths.js";
import { getBlogPosts } from "../lib/blog.js";
import { flatServices } from "../lib/services.js";
import { buildAgentIndex } from "./agent-index.js";
import { SITE_URL, absoluteUrl, getMeta, getRoutes, rssPath } from "./meta.js";

const xml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const postUrl = (p) => absoluteUrl(localePath(`/blog/${p.slug}`, p.lang));

const sitemap = () => {
  const dates = new Map(LOCALES.flatMap(getBlogPosts).map((p) => [postUrl(p), p.date]));
  const urls = getRoutes().map((path) => {
    const loc = getMeta(path).canonical;
    const date = dates.get(loc);
    return `  <url><loc>${loc}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
};

const rss = (lang) => {
  const { t } = content[lang];
  const items = getBlogPosts(lang).map(
    (p) => `    <item>
      <title>${xml(p.title)}</title>
      <link>${postUrl(p)}</link>
      <guid>${postUrl(p)}</guid>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <description>${xml(p.description)}</description>
    </item>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(t.seo.blog.title)}</title>
    <link>${absoluteUrl(localePath("/blog", lang))}</link>
    <description>${xml(t.seo.blog.description)}</description>
    <language>${lang}</language>
    <atom:link href="${absoluteUrl(rssPath(lang))}" rel="self" type="application/rss+xml"/>
${items.join("\n")}
  </channel>
</rss>
`;
};

const link = (title, path, note) => `- [${title}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;
const bullets = (items) => items.map((x) => `- ${x}`).join("\n");

const llms = () => {
  const { t, services } = content.en;
  const posts = LOCALES.flatMap(getBlogPosts);
  return `# ${t.name} — ${t.role}

> ${t.seo.home.description}

The site is in English (${SITE_URL}/) and Spanish (${SITE_URL}/es). Full text of every page: ${SITE_URL}/llms-full.txt

## Pages
${[link(t.about.title, "/about"), link(t.services.kicker, "/services"), link(t.blog.title, "/blog")].join("\n")}

## Services
${flatServices(services).map((s) => link(s.title, `/services#${s.id}`, s.problem)).join("\n")}

## Case studies
${t.work.projects.map((p) => link(p.title, `/work/${p.id}`, `${p.org}. ${p.result}`)).join("\n")}

## Notes
${posts.map((p) => link(p.title, localePath(`/blog/${p.slug}`, p.lang), p.description)).join("\n")}

## Contact
${bullets(t.social.map((s) => `${s.name}: ${s.link.replace("mailto:", "")}`))}
- CV (English): ${absoluteUrl(content.en.t.cv.href)}
- CV (Spanish): ${absoluteUrl(content.es.t.cv.href)}
`;
};

const llmsFull = async () => {
  const sections = await Promise.all(
    LOCALES.map(async (lang) => {
      const { t, services } = content[lang];
      const posts = await Promise.all(
        getBlogPosts(lang).map(async (p) => {
          const body = (await loaders[`${lang}/${p.slug}`]()).default;
          return `### ${p.title}\n${postUrl(p)} · ${p.date}\n\n${body.trim()}`;
        }),
      );
      return `# ${t.name} — ${t.role} (${lang})

${t.hero.profile.join("\n\n")}

## ${t.services.title}
${services.lines
  .map(
    (line) => `### ${line.title}
${line.summary}

${line.services
  .map(
    (s) => `#### ${s.title}
${s.problem}
${t.services.labels.deliverables}: ${s.deliverables.join("; ")}
${t.services.labels.stack}: ${s.stack.join(", ")}
${t.services.labels.engagement}: ${services.engagements[s.engagement]}`,
  )
  .join("\n\n")}`,
  )
  .join("\n\n")}

## ${t.about.cases}
${t.work.projects
  .map(
    (p) => `### ${p.title} (${p.org})
${absoluteUrl(localePath(`/work/${p.id}`, lang))}
${t.work.labels.problem}: ${p.problem}
${t.caseStudy.role}:
${bullets(p.role)}
${t.work.labels.pipeline}: ${p.pipeline.join(" -> ")}
${p.decisions.length ? `${t.caseStudy.decisions}:\n${bullets(p.decisions)}\n` : ""}${t.work.labels.result}: ${p.result}`,
  )
  .join("\n\n")}

## ${t.experience.title}
${t.experience.items.map((x) => `### ${x.title} — ${x.company} (${x.date})\n${bullets(x.points)}`).join("\n\n")}

## ${t.stack.kicker}
${bullets(t.stack.layers.map((l) => `${l.name}: ${l.items.join(", ")}`))}

## ${t.certifications.kicker}
${bullets(t.certifications.groups.map((g) => `${g.issuer} (${g.years}): ${g.items.join("; ")}`))}

## ${t.education.title}
${bullets(t.education.items.map((x) => `${x.detail}, ${x.name} (${x.date})`))}
${bullets(t.education.languages.map((l) => `${l.name}: ${l.level}`))}

## ${t.approach.kicker}
${bullets(t.approach.items.map((i) => `${i.title}: ${i.desc}`))}
${posts.length ? `\n## ${t.blog.title}\n${posts.join("\n\n")}\n` : ""}`;
    }),
  );
  return sections.join("\n---\n\n");
};

/** { path inside dist/: file body } */
export const buildFiles = async () => ({
  "sitemap.xml": sitemap(),
  "rss.xml": rss("en"),
  "es/rss.xml": rss("es"),
  "llms.txt": llms(),
  "llms-full.txt": await llmsFull(),
  "agent-index.json": await buildAgentIndex(),
});
