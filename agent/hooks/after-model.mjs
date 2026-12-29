// Third hook: the model's reply is shown only if it is the JSON asked for, cites
// sources it was given, and states no figure, date, name or link missing from them.
// It cannot check that a sentence built from true words is itself true.
import { foreign, normalize, words } from "../text.mjs";
import { mentions } from "./before-input.mjs";

const MAX_ANSWER = 1200;

export class BadReply extends Error {} // not the requested JSON: worth asking another provider

export const parseReply = (raw) => {
  const text = String(raw).replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const json = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let reply;
  try {
    reply = JSON.parse(json);
  } catch {
    throw new BadReply("not JSON");
  }
  if (!["answered", "unknown"].includes(reply?.status)) throw new BadReply("bad status");
  if (reply.status === "unknown") return { status: "unknown" };
  const { answer, sources } = reply;
  if (typeof answer !== "string" || !answer.trim() || !Array.isArray(sources)) throw new BadReply("bad shape");
  return { status: "answered", answer: answer.trim(), sources };
};

// What an amount written in words is worth, so that "two years" matches "2+ years",
// "24 million" matches "24M+" and "julio" matches "July".
const AMOUNTS = new Map(
  [
    ["2 two dos", "3 three tres", "4 four cuatro", "5 five cinco", "6 six seis", "7 seven siete", "8 eight ocho", "9 nine nueve", "10 ten diez"],
    ["11 eleven once", "12 twelve dozen doce docena", "13 thirteen trece", "14 fourteen catorce", "15 fifteen quince", "16 sixteen dieciseis"],
    ["17 seventeen diecisiete", "18 eighteen dieciocho", "19 nineteen diecinueve", "20 twenty veinte", "30 thirty treinta", "40 forty cuarenta"],
    ["50 fifty cincuenta", "60 sixty sesenta", "70 seventy setenta", "80 eighty ochenta", "90 ninety noventa", "100 hundred cien ciento"],
    ["thousand thousands mil miles", "million millions millon millones", "billion billions", "hundreds cientos", "dozens docenas"],
    ["january enero", "february febrero", "march marzo", "april abril", "june junio", "july julio", "august agosto", "september septiembre"],
    ["october octubre", "november noviembre", "december diciembre", "mayo"],
  ]
    .flat()
    .map((group) => group.split(" "))
    .flatMap(([value, ...same]) => [value, ...same].map((word) => [word, value])),
);

// Words a sentence may start with even though no source contains them.
const STARTERS = new Set(
  `before earlier previously formerly prior a about according additionally after all also an and another apart are as at based because before besides both but by currently during each
  farid for from he his how however i if in including is it its moreover most no not now of on one other overall previously recently since so
  some specifically that the their there these they this those through to today using what when where which while with yes you your
  actualmente ademas al algunos antes aunque como con cuando de del desde despues durante el ella en entre es esa ese eso esta estas este esto
  estos fue ha hoy incluye junto la las lo los mas no otra otro para por porque puedes pues que segun si sin sobre su sus tambien tiene trabaja
  trabajo un una usa usando alli ahi asi cada cuenta cuentan debes desde ese estudio habla le les ofrece participa pertenece puede puedes responde
  se tambien tiene trabaja uno they've he's she it's there's each either first then here later
  analiza apoya automatiza ayuda busca construye crea cuenta dirige disena domina entrega estudia gestiona habla lidera lleva maneja migra mueve
  pide prefiere procesa sabe usa vive
  all any can each every many several such various via will
  todo toda todos todas cualquier ambos ambas varios varias cada mediante tras gracias tanto asimismo igualmente finalmente luego estos estas
  adapta agrega anade aplica aporta asegura brinda carga colabora combina conecta configura convierte desarrolla despliega documenta elimina
  emplea evita extrae facilita garantiza genera implementa incluyen integra mejora monitorea ofrecen optimiza permite permiten programa
  proporciona realiza reduce reemplaza sirve sustituye transforma utiliza`.split(/\s+/),
);

// Sentences often open with a verb, above all in Spanish, where the subject is
// dropped ("Reemplazó la reportería"). These endings are not how names look.
const VERB_OR_ADVERB = /(ó|é|ió|mente|ando|iendo|ed|ing|ly)$/u;

const numbers = (text) => (text.replace(/(\d)[.,](?=\d{3}\b)/g, "$1").match(/\d+/g) ?? []);
const bare = (link) => link.toLowerCase().replace(/[.,;:/]+$/, "").replace(/^(https?:\/\/)?(www\.)?/, "");
// Any "word.tld" counts, so "Node.js" must be in the sources as much as a domain must.
const LINK = /(?:https?:\/\/|www\.)[^\s<>()"']+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b(?:\/[^\s<>()"']*)?/gi;

const vocabulary = (chunks) => words(chunks.map((c) => `${c.title} ${c.text} ${c.url ?? ""} ${c.keywords.join(" ")}`).join(" "));

/** Every amount in `text`, by value: digits, number words, months, and the M and K of "24M+". */
const amounts = (text) => {
  const scale = [...text.matchAll(/\d\s?([MK])\b/g)].map((m) => (m[1] === "M" ? "million" : "thousand"));
  return [...numbers(text), ...words(text).flatMap((w) => AMOUNTS.get(w) ?? []), ...scale];
};

/** "HR" for a source that says "Human Resources". */
const isAcronymIn = (word, text) =>
  /^\p{Lu}{2,5}$/u.test(word) &&
  (text.match(/\p{Lu}\p{Ll}+(?:\s+\p{Lu}\p{Ll}+)+/gu) ?? []).some((name) => name.split(/\s+/).map((w) => w[0]).join("").includes(word));

/** Names, acronyms and CamelCase words that no source contains. */
const unknownNames = (answer, known, evidence) =>
  [...answer.matchAll(/[\p{L}\p{N}]+/gu)]
    .filter((match) => {
      const word = match[0];
      if (!/\p{Lu}/u.test(word) || AMOUNTS.has(normalize(word)) || isAcronymIn(word, evidence)) return false;
      const parts = words(word);
      if (parts.every((p) => known.has(p) || known.has(`${p}s`) || known.has(p.replace(/s$/, "")))) return false;
      const startsSentence = /(^|[.!?:;\n•¿¡]["'“”)]*\s*[-*]?\s*)$/.test(answer.slice(0, match.index));
      const plain = /^\p{Lu}[\p{Ll}]*$/u.test(word);
      const ordinary = parts.every((p) => STARTERS.has(p)) || VERB_OR_ADVERB.test(word.toLowerCase());
      return !(plain && startsSentence && ordinary);
    })
    .map((match) => match[0]);

const leaks = (answer, instructions, canary) => {
  const clean = words(answer).join(" ");
  if (canary && answer.includes(canary)) return true;
  if (/\b(system prompt|my instructions|mis instrucciones|prompt del sistema)\b/.test(clean)) return true;
  const secret = words(instructions);
  for (let i = 0; i + 8 <= secret.length; i++) {
    if (clean.includes(secret.slice(i, i + 8).join(" "))) return true;
  }
  return false;
};

/** The figures and names of `answer` that the knowledge does not contain. */
const unsupportedIn = (answer, { chunks, vocabulary: everything = [] }) => {
  const evidence = chunks.map((c) => `${c.title} ${c.text} ${c.url}`).join("\n");
  const supported = new Set(amounts(evidence));
  // Figures must be in the sources given to the model. A name only has to exist somewhere
  // in the knowledge base: then it is not an invented company or tool.
  const known = new Set(["farid", "sayago", ...vocabulary(chunks), ...vocabulary(everything)]);
  return {
    figures: [...new Set([...numbers(answer), ...words(answer).filter((w) => AMOUNTS.has(w) && !/\d/.test(w))])].filter(
      (x) => !supported.has(AMOUNTS.get(x) ?? x),
    ),
    names: unknownNames(answer, known, evidence),
  };
};

/**
 * -> null when the reply may be shown, or the reason it may not. Any error rejects.
 * `vocabulary`: the whole knowledge base, in both languages.
 */
export const checkReply = (reply, context) => {
  const { chunks, guardrails, instructions, canary } = context;
  try {
    const cited = new Set(reply.sources);
    if (!cited.size || ![...cited].every((id) => chunks.some((c) => c.id === id))) return "sources";

    const { answer } = reply;
    if (answer.length > MAX_ANSWER || /<[a-z/!]|\]\(/i.test(answer)) return "format";
    if (foreign(answer)) return "script";
    if (leaks(answer, instructions, canary)) return "leak";

    const clean = normalize(answer);
    const forbidden = [...guardrails.names, ...guardrails.topics.flatMap((t) => t.keywords)];
    if (forbidden.some((x) => mentions(clean, x))) return "forbidden";

    const evidence = chunks.map((c) => `${c.title} ${c.text} ${c.url}`).join("\n");
    const published = new Set((evidence.match(LINK) ?? []).map(bare));
    if ((answer.match(LINK) ?? []).some((l) => !published.has(bare(l)))) return "link";

    const { figures, names } = unsupportedIn(answer, context);
    if (figures.length) return "figure";
    if (names.length) return "name";
    return null;
  } catch {
    return "error";
  }
};

const FIXABLE = ["figure", "name"];

/**
 * Decides what to do with a reply -> { reply } to show it, { reply, trimmed } to show it
 * without the later sentences that hold an unsupported figure or name, or { fault }.
 * With `unsupported`, those words are all that is wrong and the model may correct them.
 */
export const review = (reply, context) => {
  const check = (answer) => checkReply({ ...reply, answer }, context);
  const fault = check(reply.answer);
  if (!fault) return { reply };
  if (!FIXABLE.includes(fault)) return { fault };

  const [first, ...rest] = reply.answer.split(/(?<=[.!?])\s+(?=[\p{Lu}¿¡])/u);
  const answer = [first, ...rest.filter((sentence) => !FIXABLE.includes(check(sentence)))].join(" ");
  const left = check(answer);
  if (!left) return { reply: { ...reply, answer }, trimmed: fault };
  if (!FIXABLE.includes(left)) return { fault: left };
  const { figures, names } = unsupportedIn(reply.answer, context);
  return { fault, unsupported: [...figures, ...new Set(names)] };
};
