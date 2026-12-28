// Keyword search in memory. The knowledge base is a few dozen short chunks.
// A chunk: { id, locale, title, url, keywords: string[], text }
import { stem, terms, words } from "./text.mjs";

const TOP = 6;
const MAX_CHARS = 5000;

const indexOf = (chunk) => ({
  chunk,
  strong: new Set(words(`${chunk.title} ${chunk.keywords.join(" ")}`).map(stem)),
  weak: new Set(words(chunk.text).map(stem)),
});

/** -> { chunks, coverage }: best chunks first, and the share of query terms they contain. */
export const search = (allChunks, query, locale, extra = []) => {
  const docs = allChunks.filter((c) => c.locale === locale).map(indexOf);
  const wanted = terms(query);
  const scored = [...wanted.map((t) => [t, 1]), ...extra.filter((t) => !wanted.includes(t)).map((t) => [t, 0.4])];

  const ranked = docs
    .map((doc) => {
      let score = 0;
      for (const [term, weight] of scored) {
        const hit = doc.strong.has(term) ? 3 : doc.weak.has(term) ? 1 : 0;
        if (!hit) continue;
        const df = docs.filter((d) => d.strong.has(term) || d.weak.has(term)).length;
        score += weight * hit * Math.log(1 + docs.length / df);
      }
      return { doc, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP);

  let size = 0;
  const top = ranked.filter((r, i) => (size += r.doc.chunk.text.length) <= MAX_CHARS || i === 0);
  const matched = wanted.filter((t) => top.some(({ doc }) => doc.strong.has(t) || doc.weak.has(t)));
  return { chunks: top.map((r) => r.doc.chunk), coverage: wanted.length ? matched.length / wanted.length : 0 };
};
