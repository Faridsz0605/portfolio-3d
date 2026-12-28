// Second hook: without enough sources there is nothing to say, so no model is called.
import { search } from "../search.mjs";
import { foreign, normalize, terms } from "../text.mjs";

export const MIN_COVERAGE = 0.6;

// "Who is he?" and "What does he do?" are made only of words search ignores.
const ABOUT_HIM = /\b(who is|who are you|about (him|farid)|what (does|do) (he|farid|you) do|quien (es|eres)|que hace|a que se dedica|sobre (el|farid))\b/;

/** -> the chunks to answer from, or null. Any error also returns null. */
export const selectSources = (chunks, { message, history, locale }) => {
  try {
    // However many words match, text in another alphabet never reaches a model.
    if (foreign(message.normalize("NFKC"))) return null;
    const earlier = terms(history.join(" "));
    // "Tell me more" has no words of its own: search with the previous question.
    const own = terms(message).length > 0;
    const about = !own && ABOUT_HIM.test(normalize(message));
    const query = own ? message : about ? "profile" : (history.at(-1) ?? "");
    const found = search(chunks, query, locale, own ? earlier : []);
    return found.chunks.length && found.coverage >= MIN_COVERAGE ? found.chunks : null;
  } catch {
    return null;
  }
};
