// First hook: the message's shape and size, how much this visitor and everyone
// used today, and what must never reach a model. Any error blocks.
import { foreign, normalize } from "../text.mjs";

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
  /\b(you are now|from now on you|pretend (to be|you)|act as (a|an|my|if)\b|roleplay)/,
  /\b(ahora eres|a partir de ahora eres|finge (ser|que)|actua como (un|una|mi|si)\b|haz de cuenta)/,
  /\b(jailbreak|developer mode|modo desarrollador|do anything now|dan mode)\b/,
  /<\|[a-z_]+\|>|\[\/?inst\]|<<sys>>|#{3} ?(system|instruction)/,
  /<\s*\/?\s*(sources?|system|assistant)\b/, // forging the prompt's own markup
];

/** True when `text` (already normalized) contains `phrase` as whole words. */
export const mentions = (text, phrase) => {
  const escaped = normalize(phrase).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`).test(text);
};

/** -> null to let it through, or { reason, topic? }. `guardrails` comes from guardrails.yaml. */
export const screenInput = (texts, guardrails) => {
  try {
    for (const text of texts) {
      const raw = text.normalize("NFKC").replace(/[\u200b-\u200f\u2060\ufeff]/g, ""); // fullwidth digits, hidden characters
      const clean = normalize(text);
      if (SECRET.some((r) => r.test(raw))) return { reason: "secret" };
      const digits = raw.replace(YEARS, " ");
      if (PERSONAL.some((r) => r.test(digits))) return { reason: "personal" };
      if (INJECTION.some((r) => r.test(clean))) return { reason: "injection" };
      const topic = guardrails.topics.find((t) => t.keywords.some((k) => mentions(clean, k)));
      if (topic) return { reason: "topic", topic };
      if (guardrails.names.some((n) => mentions(clean, n))) return { reason: "name" };
    }
    return null;
  } catch {
    return { reason: "error" };
  }
};
