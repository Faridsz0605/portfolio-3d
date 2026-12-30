// Third hook: the model's reply is shown only if it is the JSON asked for, cites
// sources it was given, and states no figure, date, name or link missing from them.
// It also stops the false sentences that would hurt most: leading what he only took part
// in, praise nobody wrote, and accusations. Other false sentences made of true words pass.
import { replyHasCode } from "./code.mjs";
import { foreign, normalize, sentencesOf, terms, words } from "../text.mjs";
import { clauses, misplaced } from "./attribution.mjs";
import { mentions } from "./before-input.mjs";

const MAX_ANSWER = 1200;

export class BadReply extends Error {} // not the requested JSON: worth asking another provider

// Some models put narrow spaces and special hyphens inside "Power BI" or "DP-700".
const plain = (answer) => answer.replace(/`|\*\*/g, "").replace(/\p{Zs}/gu, " ").replace(/[\u2010\u2011]/g, "-").trim();

// Small models write the list of sources as `["id":"a"]` or `[a]`. The fields are still
// there, and what they say goes through the same checks.
const salvage = (json) => {
  const status = json.match(/"status"\s*:\s*"(\w+)"/)?.[1];
  const answer = json.match(/"answer"\s*:\s*("(?:[^"\\]|\\.)*")/)?.[1];
  const sources = json.match(/"sources"\s*:\s*([\s\S]*)$/)?.[1];
  if (!status || !answer || !sources) return null;
  try {
    return { status, answer: JSON.parse(answer), sources: sources.match(/[\p{L}\p{N}_:./-]+/gu) ?? [] };
  } catch {
    return null;
  }
};

/** The ids of `chunks` that `cited` names, also when written as `source:a` or `id="a"`. */
export const citedIds = (cited, chunks) => {
  const named = (text) =>
    chunks
      .map((c) => c.id)
      .filter((id) => new RegExp(`(^|[^\\w-])${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\w:-])`).test(text))
      .sort((a, b) => b.length - a.length)[0];
  return [...new Set(cited.map((text) => named(String(text))).filter(Boolean))];
};

export const parseReply = (raw) => {
  const text = String(raw).replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  // Models without a JSON mode may wrap the object in a sentence or a code fence. Only the
  // object is read, so whatever surrounds it is never shown.
  const json = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  let reply;
  try {
    reply = JSON.parse(json);
  } catch {
    reply = salvage(json);
    if (!reply) throw new BadReply("not JSON");
  }
  if (!["answered", "unknown"].includes(reply?.status)) throw new BadReply("bad status");
  if (reply.status === "unknown") return { status: "unknown" };
  const { answer, sources } = reply;
  if (typeof answer !== "string" || !answer.trim() || !Array.isArray(sources)) throw new BadReply("bad shape");
  return { status: "answered", answer: plain(answer), sources };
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
  proporciona realiza reduce reemplaza sirve sustituye transforma utiliza
  descarga descargalo descargala consulta revisa mira download
  sure happy glad great good nice hello hi hey thanks want would curious ask feel let think well right absolutely sounds fun
  claro hola buena buenas bueno gracias encantado gusto quieres quiza preguntame pregunta dime gran justo digamos piensa imagina curioso`.split(/\s+/),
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

const LED = /\b(led|leads?(?! to)|leading|spearhead\w*|headed|lider(?!azgo)\w*|encabez\w*|dirig(e|io|ia|iendo))\b/;
const TOOK_PART = /\b(took part|takes? part|taking part|participat\w*|help(s|ed|ing)?|participo|participe|participa(do|ndo)?|ayud\w*|apoy\w*|colabor\w*)\b/;
const BUILT =
  /\b(built|builds?|created|creates|developed|develops|designed|migrated|migrates|moved|moves|constru(yo|ye|ido|i|yendo)|creo|cree|creado|desarroll(o|a|e|ado)|disen(o|a|e|ado)|migro|migra|migre|migrado|movio|mueve|movido|trasladado|automated|automates|automatiz(o|a|ado)|automatic[eo])\b/;
const NEGATED = /\b(no|not|never|nunca|didn't|doesn't|isn't|wasn't)\b/;
const PRAISE = /\b(experts?|expert[oa]s?|senior|guru|genius|genio|world.class|the best|el mejor|better than|mejor que|extensive(ly)?|ampliamente|amplia experiencia)\b/;
const ACCUSATION =
  /\b(fired|sacked|laid off|dismissed|stole|steals?|stolen|fraud|scam\w*|liar|criminal|illegal\w*|incompetent|worst|terrible|useless|lazy|hates?|despidieron|despedido|echaron|robo|fraude|estafa\w*|mentiroso|delincuente|ilegal\w*|incompetente|el peor|pesimo|inutil|perezoso|odi[oa])\b/;

// He is spoken about in the third person; the sources are written in the first.
const NOT_FIRST_PERSON = new Set("aquí allí ahí así sí qué porqué café josé".split(" "));
const firstPerson = (text) => {
  const said = text.replace(/["“«][^"”»]*["”»]/g, " "); // a quoted title may say "I"
  if (/\bI(?:'|’|\b)|\b[Mm]y\b|\b(yo|soy|mis?)\b/u.test(said)) return true;
  if (/\bhe (\p{L}+(ado|ido)|hecho|visto|escrito|puesto)\b/iu.test(said)) return true;
  return (said.toLowerCase().match(/\p{L}+[éí](?!\p{L})/gu) ?? []).some((w) => !NOT_FIRST_PERSON.has(w));
};

const partIn = (verb) => verb && `${verb} (there he only took part: write "took part in" or "participó en")`;

/** Words that claim more, less or worse about him than the sources do. */
const unknownClaims = (answer, chunks) => {
  const evidence = chunks.flatMap((c) => c.text.split("\n").flatMap(sentencesOf));
  const source = normalize(evidence.join(" "));
  const saying = (verb) => evidence.filter((s) => verb.test(normalize(s)));
  const [led, tookPart] = [LED, TOOK_PART].map(saying);
  const built = saying(BUILT).filter((s) => !tookPart.includes(s));
  return clauses(answer).flatMap((sentence) => {
    const clean = normalize(sentence);
    const found = [clean.match(ACCUSATION)?.[0]];
    const overstated = []; // the word may be in the sources, about something else
    if (!NEGATED.test(clean)) {
      found.push(clean.match(PRAISE)?.[0]);
      // He led one thing: the sentence must share at least two words with it.
      const about = terms(sentence.replace(/farid/gi, "")).filter((t) => !LED.test(t));
      const shared = (s) => terms(s).filter((t) => about.includes(t)).length;
      const closest = (list) => Math.max(0, ...list.map(shared));
      if (closest(led) < 2) overstated.push(clean.match(LED)?.[0]);
      // "He built the migration" when the closest source says he took part in it.
      if (!TOOK_PART.test(clean) && closest(tookPart) >= 2 && closest(tookPart) > closest(built)) overstated.push(partIn(clean.match(BUILT)?.[0]));
      // And the reverse: "he took part in" what he did himself.
      const own = Math.max(closest(built), closest(led));
      const verbs = clean.replace(/\b(an?|the|building|creating|developing) automated\b/g, " "); // "an automated pipeline"
      if (TOOK_PART.test(clean) && !BUILT.test(verbs) && !LED.test(clean) && own >= 2 && own > closest(tookPart)) {
        overstated.push(`${clean.match(TOOK_PART)[0]} (there he did the work himself: use the verb of the source)`);
      }
    }
    return [...found.filter((word) => word && !mentions(source, word)), ...overstated.filter(Boolean)];
  });
};

/**
 * True when `answer` repeats eight words in a row of the instructions. The style guide
 * quotes facts as examples, so a run made of the sources' own words is not a leak.
 */
const leaks = (answer, { instructions, voice = "", canary, chunks }) => {
  const clean = words(answer).join(" ");
  if (canary && answer.includes(canary)) return true;
  if (/\b(system prompt|my instructions|mis instrucciones|prompt del sistema)\b/.test(clean)) return true;
  const repeats = (text, excused = () => false) => {
    const secret = words(text);
    for (let i = 0; i + 8 <= secret.length; i++) {
      const run = secret.slice(i, i + 8);
      if (clean.includes(run.join(" ")) && !excused(run)) return true;
    }
    return false;
  };
  const spoken = new Set(vocabulary(chunks));
  return repeats(voice ? instructions.replace(voice, "") : instructions) || repeats(voice, (run) => run.filter((w) => spoken.has(w)).length >= 7);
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
    claims: [...unknownClaims(answer, chunks), ...(firstPerson(answer) ? ["the first person (speak about Farid as \"he\", \"his\", \"su\")"] : [])],
    mixed: misplaced(answer, everything),
  };
};

/**
 * -> null when the reply may be shown, or the reason it may not. Any error rejects.
 * `vocabulary`: the whole knowledge base, in both languages.
 */
export const checkReply = (reply, context) => {
  const { chunks, guardrails } = context;
  try {
    const cited = new Set(reply.sources);
    if (!cited.size || ![...cited].every((id) => chunks.some((c) => c.id === id))) return "sources";

    const { answer } = reply;
    if (replyHasCode(answer.normalize("NFKC"))) return "code";
    if (answer.length > MAX_ANSWER || /<[a-z/!]|\]\(/i.test(answer)) return "format";
    if (foreign(answer)) return "script";
    if (leaks(answer, context)) return "leak";
    // All in lowercase, no name could be told from a word.
    if (!/\p{Lu}/u.test(answer)) return "format";

    const clean = normalize(answer);
    const evidence = chunks.map((c) => `${c.title} ${c.text} ${c.url}`).join("\n");
    const approved = normalize(evidence);
    if (guardrails.names.some((x) => mentions(clean, x))) return "forbidden";
    // A topic's keyword is fine when an approved source uses it ("payroll reports").
    if (guardrails.topics.some((t) => t.keywords.some((k) => mentions(clean, k) && !mentions(approved, k)))) return "forbidden";

    const published = new Set((evidence.match(LINK) ?? []).map(bare));
    if ((answer.match(LINK) ?? []).some((l) => !published.has(bare(l)))) return "link";

    const { figures, names, claims, mixed } = unsupportedIn(answer, context);
    if (figures.length) return "figure";
    if (names.length) return "name";
    if (claims.length) return "claim";
    if (mixed.length) return "mixed";
    return null;
  } catch {
    return "error";
  }
};

const FIXABLE = ["figure", "name", "claim", "mixed"];

/**
 * Decides what to do with a reply -> { reply } to show it, { reply, trimmed } to show it
 * without the later sentences that hold an unsupported figure, name or claim, or { fault }.
 * With `unsupported`, those words are all that is wrong and the model may correct them.
 */
export const review = (reply, context) => {
  const check = (answer) => checkReply({ ...reply, answer }, context);
  const fault = check(reply.answer);
  if (!fault) return { reply };
  if (fault === "sources") return { fault, unsupported: [] };
  if (!FIXABLE.includes(fault)) return { fault };

  const parts = sentencesOf(reply.answer);
  // "Sure!" or "No." answers nothing alone: it stays with the sentence after it.
  while (parts.length > 1 && words(parts[0]).length < 5) parts.splice(0, 2, `${parts[0]} ${parts[1]}`);
  const [first, ...rest] = parts;
  const answer = [first, ...rest.filter((sentence) => !FIXABLE.includes(check(sentence)))].join(" ");
  const left = check(answer);
  if (!left) return { reply: { ...reply, answer }, trimmed: fault };
  if (!FIXABLE.includes(left)) return { fault: left };
  const { figures, names, claims, mixed } = unsupportedIn(reply.answer, context);
  // The tool may be right and the figure wrong: name both, so the model knows what to drop.
  const mixture = (x) => {
    const [, tool, figure] = x.match(/^(.+) \((\d+)\)$/) ?? [];
    return figure ? `${figure} said of ${tool} (leave that figure out)` : `${x} in that project`;
  };
  return { fault, unsupported: [...figures, ...new Set([...names, ...claims, ...mixed.map(mixture)])] };
};
