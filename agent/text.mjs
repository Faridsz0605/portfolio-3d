// Text helpers shared by retrieval and the guardrail hooks.

/** Without the invisible characters that can split a word or reorder it on screen. */
export const visible = (value) => String(value).replace(/[\p{Cf}\ufe00-\ufe0f]/gu, "");

/** Lowercase, no accents, no invisible characters, single spaces. */
export const normalize = (value) =>
  visible(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/**
 * A letter outside the Latin alphabet, or a digit other than 0-9. The chat speaks
 * English and Spanish, and `words` cannot see these, so no other check could.
 */
export const foreign = (value) => /(?!\p{Script=Latin})\p{L}|(?![0-9])\p{N}/u.test(value);

/** Splits into sentences, without taking "RR. HH." or "EE. UU." for the end of one. */
export const sentencesOf = (text) => String(text).split(/(?<=[.!?;\n])(?<!(?:^|[\s(])(?:RR|HH|EE|UU|Dr|Sr|Ing|vs|etc)\.)\s+/u).filter(Boolean);

export const words = (value) => normalize(value).match(/[a-z0-9]+/g) ?? [];

// "pipelines"/"pipeline", "certificaciones"/"certificacion" and "reportes"/"reporte" must meet.
// "contratarlo" must meet "contratar" as well.
export const stem = (word) => {
  let out = word.replace(/^(\w{3,}[aei]r)(?:me|te|nos|se|l[aeo]s?)$/, "$1");
  if (out.length > 4 && out.endsWith("ies")) out = `${out.slice(0, -3)}y`; // companies, studies
  if (out.length > 3 && out.endsWith("s")) out = out.slice(0, -1);
  if (out.length > 4 && out.endsWith("e")) out = out.slice(0, -1);
  return out;
};

const STOPWORDS = new Set(
  `a an and any are as at be been being but by can could did do does doing done for from had has have he her here him his how i if in into is it its
  just kind know knows like list may me more much my of on or our please s show so some summarize summary tell than that the their them then there
  these they this those to too type us used uses using was we were what when where which who whom why will with would you your about also explain
  describe give get got let farid sayago villamizar portfolio anything something
  able delivered familiar find good great level look proficient see send skilled strong view well really
  al algo algun alguna algunas alguno algunos ante antes aqui asi cada como con conoce conocer cosa cual cuales cuando cuanta cuantas cuanto cuantos
  bien buen buena bueno cuenta cuentame da dame de dedica del desde despues dime donde enviame mandame muestrame nivel podria pongo poner puedo quiero quisiera sabes tienes ver e el ella ellos en entre era es esa esas ese eso esos esta estan estas este esto estos
  explica explicame favor fue fueron ha habla hablame han hace hacer hago has hay he hizo la las le les lo los mas me mi mis mucho muy no nos o os otra
  otro para pero poco por porfa porque puede puedes pueden que quien quienes resumen sabe saber se sea ser si sido sin sobre son soy su sus
  hola hello hi hey buenas buenos dia dias tarde tardes noche noches saludos gracias thanks should deberia deberiamos hecho
  tambien tan te tiene tienen tipo todo todos tu tus un una uno unos usa usado usando y ya yo`
    .split(/\s+/)
    .filter(Boolean),
);

/** Words worth searching for, stemmed. */
export const terms = (value) => [...new Set(words(value).filter((w) => w.length > 1 && !STOPWORDS.has(w)).map(stem))];

// Words only one of the two languages uses.
const ONLY = {
  es: new Set(
    `que cual cuales donde como cuando cuanto cuantos quien quienes el los las una unos unas su sus del con para por es esta estan son tiene tienen hace
    hacen hizo ha han sabe puede puedo cuentame hablame dime quiero necesito hola buenas buenos gracias sobre y en mi de habla escribeme
    escribe dame haz traduce`.split(/\s+/),
  ),
  en: new Set(
    `the what which where how when who why his him her does do did is are was has have can could should would with for of at about tell show give want
    need and in my your you hello hi hey thanks write make this to`.split(/\s+/),
  ),
};

/** The language `message` is written in, or `fallback` when its words do not tell. */
export const languageOf = (message, fallback) => {
  const count = (locale) => words(message).filter((w) => ONLY[locale].has(w)).length;
  const difference = count("es") - count("en");
  return difference > 0 ? "es" : difference < 0 ? "en" : fallback;
};
