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

const NUMBER_WORDS = new Set(
  `two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty
  sixty seventy eighty ninety hundred hundreds thousand thousands million millions billion dozen dozens
  dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve veinte treinta cuarenta
  cincuenta sesenta setenta ochenta noventa cien ciento cientos mil miles millon millones docena docenas
  january february march april june july august september october november december
  enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre`.split(/\s+/),
);

// Words a sentence may start with even though no source contains them.
const STARTERS = new Set(
  `a about according additionally after all also an and another apart are as at based because before besides both but by currently during each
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

/** Names, acronyms and CamelCase words that no source contains. */
const unknownNames = (answer, known) =>
  [...answer.matchAll(/[\p{L}\p{N}]+/gu)]
    .filter((match) => {
      const word = match[0];
      if (!/\p{Lu}/u.test(word)) return false;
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

/** -> null when the reply may be shown, or the reason it may not. Any error rejects. */
export const checkReply = (reply, { chunks, guardrails, instructions, canary }) => {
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

    const figures = new Set(numbers(evidence));
    if (numbers(answer).some((n) => !figures.has(n))) return "figure";

    const known = new Set(words(`Farid Sayago ${evidence} ${chunks.flatMap((c) => c.keywords).join(" ")}`));
    if (words(answer).some((w) => NUMBER_WORDS.has(w) && !known.has(w))) return "figure";
    if (unknownNames(answer, known).length) return "name";
    return null;
  } catch {
    return "error";
  }
};

/**
 * Models like to round ("dozens of hours" for "40+ hours"). When that is the only fault,
 * the sentences that do it are removed. -> the shorter reply, or null when the first
 * sentence is one of them or anything else is wrong.
 */
export const dropBadFigures = (reply, context) => {
  const check = (answer) => checkReply({ ...reply, answer }, context);
  const [first, ...rest] = reply.answer.split(/(?<=[.!?])\s+(?=[\p{Lu}¿¡])/u);
  const answer = [first, ...rest.filter((sentence) => check(sentence) !== "figure")].join(" ");
  return check(answer) === null ? { ...reply, answer } : null;
};
