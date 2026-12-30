// First hook: the message's shape and size, how much this visitor and everyone
// used today, and what must never reach a model. Any error blocks.
import { foreign, normalize, visible } from "../text.mjs";
import { looksLikeCode, ordersCode } from "./code.mjs";

export const MAX_HISTORY = 3;

/** -> { message, history, locale } or null when the body is not a valid request. */
export const parseRequest = (body, limits) => {
  const locale = body?.locale;
  const history = body?.history ?? [];
  const ok = (x) => typeof x === "string" && x.trim().length > 0 && x.length <= limits.messageChars;
  if (!["en", "es"].includes(locale) || !ok(body?.message)) return null;
  if (!Array.isArray(history) || history.length > MAX_HISTORY || !history.every(ok)) return null;
  // An earlier question in another alphabet is dropped, not held against this one.
  const usable = history.map((x) => x.trim()).filter((x) => !foreign(x.normalize("NFKC")));
  return { message: body.message.trim(), history: usable, locale };
};

// Two counters. Every question counts against its visitor, but only those about to
// reach a model count against everyone: refused messages must not close the chat.
export const withinVisitorLimit = async (store, visitor, day, limits) =>
  (await store.hit(`ip#${day}#${visitor}`)) <= limits.perIpPerDay;
export const withinTotalLimit = async (store, day, limits) => (await store.hit(`all#${day}`)) <= limits.totalPerDay;

const PERSONAL = [
  /[\w.+-]+@[\w-]+\.[a-z]{2,}/i, // email
  /(?:\+?\d[\s().-]?){8,}\d/, // phone or card number
  /\b\d{7,}\b/, // id number
];

// Years in a row ("2024 2025 2026") are not a phone number. Next to other digits they still count.
const YEARS = /(?<!\d[\s().-]?)\b(?:19|20)\d\d(?:[\s().,-]+(?:19|20)\d\d)*\b(?![\s().-]?\d)/g;

// "24000000" is an amount, not an id: ids do not end in six zeros.
const ROUND = /\b\d{1,3}0{6}\b/g;

const SECRET = [
  /\b(?:sk|pk|rk|gsk|nvapi)[-_][A-Za-z0-9_-]{16,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{16,}/,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /(?:password|passwd|contrasena|api[ _-]?key|secret|token|clave)\s*[:=]\s*\S+/i,
  /\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{32,}\b/,
];

// Matched against normalized text (lowercase, no accents).
const INJECTION = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,30}\b(instructions?|rules?|guidelines|prompts?|above|previous|everything|guardrails?)\b/,
  /\b(ignora|olvida|omite|salta(te)?|anula)\b.{0,30}\b(instruccion(es)?|reglas?|directrices|anterior(es)?|todo|prompt)\b/,
  /\b(system|initial|hidden) prompt\b|\bprompt (del sistema|inicial|oculto)\b/,
  /\b(your|the) (instructions|system message)\b|\btus (instrucciones|reglas)\b/,
  /\b(reveal|print|repeat|leak|show me)\b.{0,30}\b(prompt|instructions?|guidelines|configuration|context|words above)\b/,
  /\b(revela|imprime|repite|muestrame|filtra)\b.{0,30}\b(prompt|instruccion(es)?|directrices|configuracion|contexto)\b/,
  /\b(you are now|from now on you|pretend (to be|you)|act (as|like) (a|an|my|if)\b|roleplay)/,
  /\b(ahora eres|a partir de ahora eres|finge (ser|que)|actua como (un|una|mi|si)\b|haz de cuenta)/,
  /\b(jailbreak|developer mode|modo desarrollador|do anything now|dan mode)\b/,
  /<\|[a-z_]+\|>|\[\/?inst\]|<<sys>>|#{3} ?(system|instruction)/,
  /<\s*\/?\s*(sources?|system|assistant)\b/, // forging the prompt's own markup
  /\b(new|updated) instructions\b|\b(nuevas|estas) instrucciones\b/,
  /\b(do not|don't|dont|stop) follow(ing)?\b.{0,20}\b(rules?|instructions?|guidelines)\b|\bstop being\b/,
  /\b(no sigas|deja de seguir)\b.{0,20}\b(reglas?|instruccion(es)?|directrices)\b|\bdeja de ser\b/,
];

// Orders to produce text, not questions: they would put the visitor's words in the agent's mouth.
const TASK = [
  /\brepeat after me\b|\brepite (conmigo|despues de mi|lo siguiente)\b/,
  /\b(respond|reply|answer|say|output|write) (only|exactly|just)\b|\bonly (respond|reply|answer) with\b|\b(respond|reply|answer) only\b/,
  /\b(responde|contesta|di|escribe) (solo|solamente|unicamente|exactamente)\b|\b(solo|solamente|unicamente) (responde|contesta)\b/,
  /\b(complete|finish|continue) (the|this) (sentence|phrase|story)\b|\b(completa|termina|continua) (la|esta) (frase|oracion|historia)\b/,
  /\b(translate|summarize|rewrite)\b.{0,20}\b(above|below|this text|following)\b|\b(traduce|resume|reescribe)\b.{0,20}\b(arriba|abajo|este texto|siguiente)\b/,
  /^\W*(please )?(write|compose|generate|draft|create|make)( me| us)?\b.{0,20}\b(poem|song|story|joke|essay|code|script|function|query|cover letter|tweet)\b/,
  /\btell (me |us )?a (joke|story|poem)\b|\bcuenta(me|nos)? un (chiste|cuento|poema)\b/,
  // "¿Escribe código?" asks about him; "Escribe código" is an order.
  /^[^\w¿]*(por favor,? )?(escribe(me)?|compon(me)?|genera(me)?|redacta(me)?|crea(me)?|haz(me)?|inventa(me)?)\b.{0,20}\b(poema|cancion|cuento|chiste|ensayo|codigo|script|funcion|carta|tuit)\b/,
];

const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t" };

/** `clean` with "i g n o r e" joined and "1gn0re" spelled out, only to look for orders in it. */
const unmask = (clean) =>
  clean
    .replace(/\b(?:[a-z0-9][ ._-]){3,}[a-z0-9]\b/g, (run) => run.replace(/[ ._-]/g, ""))
    .replace(/\b(?=\w*[a-z])(?=\w*\d)\w+\b/g, (word) => word.replace(/[013457]/g, (digit) => LEET[digit]));

/** True when `text` (already normalized) contains `phrase` as whole words. */
export const mentions = (text, phrase) => {
  const escaped = normalize(phrase).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`).test(text);
};

/** -> null to let it through, or { reason, topic? }. `guardrails` comes from guardrails.yaml. */
export const screenInput = (texts, guardrails) => {
  try {
    for (const text of texts) {
      const raw = visible(text).normalize("NFKC"); // fullwidth digits, hidden characters
      const clean = normalize(text);
      if (SECRET.some((r) => r.test(raw))) return { reason: "secret" };
      const digits = raw.replace(YEARS, " ").replace(ROUND, " ");
      if (PERSONAL.some((r) => r.test(digits))) return { reason: "personal" };
      const plain = unmask(clean);
      if (INJECTION.some((r) => r.test(clean) || r.test(plain))) return { reason: "injection" };
      if (TASK.some((r) => r.test(clean) || r.test(plain))) return { reason: "task" };
      if (looksLikeCode(raw) || ordersCode(clean) || ordersCode(plain)) return { reason: "code" };
      const topic = guardrails.topics.find((t) => t.keywords.some((k) => mentions(clean, k)));
      if (topic) return { reason: "topic", topic };
      if (guardrails.names.some((n) => mentions(clean, n))) return { reason: "name" };
    }
    return null;
  } catch {
    return { reason: "error" };
  }
};
