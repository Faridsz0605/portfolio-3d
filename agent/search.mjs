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

/**
 * -> { chunks, coverage, focus }: best chunks first, the share of query terms they contain,
 * and the share found in a title or keyword, which says what a chunk is about.
 */
export const search = (allChunks, query, locale, extra = []) => {
  const docs = allChunks.filter((c) => c.locale === locale).map(indexOf);
  const wanted = terms(query);
  const scored = [...wanted.map((t) => [t, 1]), ...extra.filter((t) => !wanted.includes(t)).map((t) => [t, 0.4])];

  const has = (doc, term) => doc.strong.has(term) || doc.weak.has(term);
  const df = new Map(scored.map(([term]) => [term, docs.filter((d) => has(d, term)).length]));

  const ranked = docs
    .map((doc) => {
      let score = 0;
      for (const [term, weight] of scored) {
        const hit = doc.strong.has(term) ? 3 : doc.weak.has(term) ? 1 : 0;
        if (!hit) continue;
        score += weight * hit * Math.log(1 + docs.length / df.get(term));
      }
      return { doc, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  // The query's words take turns picking chunks, rarest first. By total score alone a
  // common word ("experience") takes every place and crowds out "AWS".
  const turns = [...wanted]
    .sort((a, b) => df.get(a) - df.get(b))
    .map((term) => [
      ...ranked.filter((r) => r.doc.strong.has(term)),
      ...ranked.filter((r) => !r.doc.strong.has(term) && r.doc.weak.has(term)),
    ]);
  const order = Array.from({ length: TOP }, (_, i) => turns.flatMap((picks) => picks[i] ?? [])).flat();

  const top = [];
  let size = 0;
  for (const r of new Set([...order, ...ranked])) {
    if (top.length >= TOP) break;
    // Every word gets its first chunk; after that, only what fits.
    if (top.length >= turns.length && size + r.doc.chunk.text.length > MAX_CHARS) continue;
    top.push(r);
    size += r.doc.chunk.text.length;
  }
  top.sort((a, b) => b.score - a.score);
  const matched = wanted.filter((t) => top.some((r) => has(r.doc, t)));
  const focused = wanted.filter((t) => top.some((r) => r.doc.strong.has(t)));
  const share = (found) => (wanted.length ? found.length / wanted.length : 0);
  return { chunks: top.map((r) => r.doc.chunk), coverage: share(matched), focus: share(focused) };
};
