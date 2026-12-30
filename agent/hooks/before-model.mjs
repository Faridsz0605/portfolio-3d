// Second hook: without enough sources there is nothing to say, so no model is called.
import { search } from "../search.mjs";
import { foreign, normalize, terms } from "../text.mjs";
import { toolsIn, toolsNamed } from "./attribution.mjs";

export const MIN_COVERAGE = 0.6;
const MIN_FOCUS = 0.5;

// "Who is he?" and "What does he do?" are made only of words search ignores.
const ABOUT_HIM = /\b(who is|who are you|about (him|farid)|what (does|do) (he|farid|you) do|quien (es|eres)|que hace|a que se dedica|sobre (el|farid))\b/;

// A question about him goes to the model even in words the sources lack ("is he punctual?"):
// it can say it does not know. Refusing it here would refuse good questions too.
const MENTIONS_HIM = /\b(he|his|him|farid|sayago)\b|\b(de|sobre|con|a) el$/;
const OVERVIEW = ["profile", "services"];

/** -> the chunks to answer from, or null. Any error also returns null. */
export const selectSources = (chunks, { message, history, locale }) => {
  try {
    // However many words match, text in another alphabet never reaches a model.
    if (foreign(message.normalize("NFKC"))) return null;
    const earlier = terms(history.join(" "));
    // "Tell me more" has no words of its own: search with the previous question.
    // A greeting or an opener ("tell me about him") has nothing to search: introduce him.
    const own = terms(message).length > 0;
    const previous = own || ABOUT_HIM.test(normalize(message)) ? undefined : history.findLast((q) => terms(q).length);
    const query = own ? message : (previous ?? "profile");
    const found = search(chunks, query, locale, own ? earlier : []);
    const covered = found.chunks.length > 0 && (found.coverage >= MIN_COVERAGE || found.focus >= MIN_FOCUS);
    if (!covered && !MENTIONS_HIM.test(normalize(message).replace(/[?!.\s]+$/, ""))) return null;
    // Asked about a tool, a model given other projects puts the tool in them.
    const tools = toolsNamed(query, toolsIn(chunks));
    const using = chunks.filter((c) => toolsNamed(`${c.title}\n${c.text}`, toolsIn(chunks)).some((t) => tools.includes(t)));
    const chosen = tools.length ? search(using, query, locale, own ? earlier : []).chunks : [];
    // Most questions need to know who he is, whatever words they use.
    const overview = chunks.filter((c) => c.locale === locale && OVERVIEW.slice(0, covered ? 1 : 2).includes(c.id));
    const sources = [...new Set([...(chosen.length ? chosen : found.chunks), ...overview])];
    return sources.length ? sources : null;
  } catch {
    return null;
  }
};
