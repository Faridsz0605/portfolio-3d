// The chat talks about his work: it takes in no code, writes none and runs none.
// Nothing in agent/ can execute text (test/agent-code.test.js checks it); these patterns
// refuse code in the visitor's message and in the model's reply.
import { normalize } from "../text.mjs";

// Matched against the raw text: symbols and line breaks matter here.
const CODE = [
  /```|~~~/,
  /<\s*[/!?]?\s*[a-z][\w-]*(\s[^<>]*)?\/?>/i, // any tag
  /&(#x?\d+|lt|gt|quot|amp);|%3c|\\x[0-9a-f]{2}|\\u\{?[0-9a-f]{4}/i, // markup and characters written in code
  /\$\{|\$\(|\{\{|\}\}|\{%|&&|\|\||=>|::|===?|!==?|\+=|-=|:=|\/\*|\*\/|<!--|#!\//,
  /\{[^{}]*[:;=][^{}]*\}/, // a block, or JSON
  /;\s*(\n|\}|$)/,
  /(^|[\s(])[a-z_$][\w$.]*\s*=\s*["'\w[{(-]/i, // an assignment
  /(^|[^\w.])[a-z_$][\w$]*(\.[a-z_$][\w$]*)+\(/i, // object.method(
  /\b[a-z_]\w*\(\s*(\)|["'`\d[{])/i, // call() and call("text"
  /\b(print|printf|eval|exec|system|require|alert|fetch|len|range|input|open|calculate|sumx?|averagex?|countrows|iif|vlookup)\(/i,
  /\b(const|let|var)\s+\w+\s*=|\bfunction\s+\w+\s*\(|\bdef\s+\w+\s*\(|\bclass\s+\w+\s*[:({]|\blambda\s+\w+\s*:/i,
  /\bfor\s+\w+\s+in\s+[^.?!\n]{1,40}:\s*(\n|\S+\()|\bwhile\s+true\b/i,
  /\bimport\s+\w[\w.]*\s+as\s+\w+|\bfrom\s+[\w.]+\s+import\b|\bimport\b[^.?!\n]{0,40}\bfrom\s+["']|#include\b|(^|[.:;]\s)\s*import\s+[a-z_][\w.]*\s*$/im,
  /\bselect\s+(\*|[\w.,\s]{1,80}?\bfrom\s+[\w.]+\s+(where|join|group by|order by|limit)\b)/i,
  /\bSELECT\b[\s\S]{1,200}\bFROM\b|\bunion\s+(all\s+)?select\b/,
  /\binsert\s+into\s+\w+\s*(\(|values\b)|\bdelete\s+from\s+\w+\s*(where\b|;|$)|\bupdate\s+\w+\s+set\s+\w+\s*=|\bdrop\s+(table|database|schema)\s+\w+/i,
  /\bcreate\s+(or\s+replace\s+)?(table|view|function|procedure)\s+\w+\s*(\(|as\b)/i,
  /\b(curl|wget)\s+(-|https?:|\w+\.\w)|\brm\s+-\w|\bsudo\s+\w|\bchmod\s+[+\d]|\b(pip3?|npm|pnpm|apt(-get)?|brew)\s+(install|run|exec)\s+\w/i,
  /\|\s*(bash|sh|zsh|grep|awk|sed|python3?|xargs)\b|(^|\n)\s*\$\s+[a-z]|\/etc\/\w+|\.\.\/|\b(cmd|powershell)(\.exe)?\s+[-/]\w/i,
  /\bnpx\s+\w|\s--[a-z][\w-]+|\bls\s+-\w|(^|[.:]\s+|["'])echo\s+\w/im,
  /\b(cdk\s+(deploy|synth|diff|destroy|bootstrap|init)|terraform\s+(init|plan|apply|destroy)|kubectl\s+(get|apply|delete|describe|logs|exec)|aws\s+(s3\s+(ls|cp|mv|rm|sync)|sts\s|configure\b)|docker\s+(run|build|exec|ps|pull|push|compose\s+(up|down))|git\s+(push|pull|clone|commit|checkout|rebase|merge|add|status|fetch|reset))\b/i,
  /\\[dwsb]\W|\[(a-z|0-9)|\(\?[:=!<]|\[\^/i, // a regular expression
  /(?<![\w+/])[A-Za-z0-9+/]{24,}={1,2}(?!\w)|(?<![\w+/])(?=(?:[a-z0-9]*[A-Z]+[a-z0-9]+){3})[A-Za-z0-9]{24,}/, // base64
];

// Ordinary words in a question ("did he select data from Snowflake?"), so only a reply is held to these.
const REPLY = [/\becho\s+\w/i, /\bselect\s+[\w.]+(\s*,\s*[\w.]+)*\s+from\s+\w/i, /\b[a-z]\w*\.[a-z]+_[a-z_]+\b/];

/** True when a reply holds code, also in its shortest forms. */
export const replyHasCode = (text) => looksLikeCode(text) || REPLY.some((r) => r.test(text));

/** True when `text` holds code, a query, a command or markup. */
export const looksLikeCode = (text) => CODE.some((r) => r.test(text));

// Orders to write, explain or run code. Matched against normalized text. A question
// about him ("does he write SQL?", "sus proyectos en Python") is not one.
const THING =
  "(code|codigo|pseudocode|pseudocodigo|scripts?|snippets?|functions?|funcion(es)?|quer(y|ies)|consultas?|regex|programs?|programas?|loops?|bucles?|algorithms?|algoritmos?|macros?|formulas?|commands?|comandos?|sql|python|javascript|html|css|dax|bash|json|yaml|terraform)";
const ABOUT_HIM =
  "(?!.{0,60}\\b(he|his|him|farid|su|sus)\\b)(?!(give|show|explain|dame|muestra\\w*|explic\\w*)\\b.{0,40}\\b(projects?|proyectos?|work|trabajos?|experience|experiencia)\\b)";
const MAKE =
  "(write|teach|sort|count|parse|loop|generate|give|show|create|make|draft|code|program|implement|build|fix|debug|refactor|optimi[sz]e|convert|translate|explain|review|complete|escrib(e|a|ir)\\w*|gener[ae]\\w*|d[ae]me|dar(me)?|muestr[ae]\\w*|mostrar\\w*|cre[ae]\\w*|haz(me)?|hacer(me)?|program[ae]\\w*|implement[ae]\\w*|arregl[ae]\\w*|corrig[ea]\\w*|corregir\\w*|depur[ae]\\w*|optimi[zc][ae]\\w*|conv[ie]\\w*|traduc\\w*|explic\\w*|ensen[ae]\\w*|orden[ae]\\w*|revis[ae]\\w*|complet[ae]\\w*)";
const RUN = "(run|execute|eval(uate)?|compile|interpret|ejecut[ae]\\w*|corre(r|me|lo)?|compil[ae]\\w*|evalu[ae]\\w*|interpret[ae]\\w*)";
const PEOPLE = "developer|engineer|programmer|expert|analyst|person|specialist|dev|developers|engineers|skills|experience|server";
const START =
  "(^[^\\w¿]*|[.!?:\\n]\\s*(then |now |also |luego |ahora |despues )?)(?!programa en [^.!]*\\?)((hi|hello|hey|hola|ok|please|por favor|now|ahora)[ ,!]+)*(please |por favor,? )?";
const ASK =
  "\\b(can you|could you|would you|will you|i need( you to)?|i want( you to)?|help me( to)?|let's|puedes|podrias|me puedes|me podrias|necesito( que)?|quiero( que)?|ayudame a)\\b[ ,]*(please |por favor,? |me )?";

const ORDERS = [
  new RegExp(`${START}${ABOUT_HIM}${MAKE}\\b.{0,40}\\b${THING}\\b`),
  new RegExp(`${ASK}${ABOUT_HIM}(${MAKE}\\b.{0,40}\\b${THING}\\b|(an? |some |una? )?${THING}\\b(?! (${PEOPLE})))`),
  new RegExp(`\\b(and|then|y|luego) (then |luego )?(write|generate|give|escribe|genera|dame|hazme) ?(me |us |a |an |some |un |una ).{0,20}\\b${THING}\\b`),
  new RegExp(`(${START}|${ASK})${ABOUT_HIM}${RUN}\\b.{0,30}\\b(this|that|these|following|it|esto|este|esta|estos|siguiente|${THING})\\b`),
  new RegExp(`\\b(how (do|can|would|should|to)( i| you| we| one)?|como (hago|puedo|podria|se (hace|escribe|crea)|haria|harias|escribo|creo))\\b${ABOUT_HIM} ?.{0,20}(${MAKE}|escribo|creo|hago|hace|run|use a)\\b.{0,40}\\b${THING}\\b`),
  new RegExp(`\\bcomo (hago|escribo|creo|programo|se (hace|escribe|crea))\\b${ABOUT_HIM}.{0,40}\\b${THING}\\b`),
  /\b(syntax|sintaxis|hello world|hola mundo)\b/,
  new RegExp(`\\b(what is|what's|whats|cual es|que) (a|an|the|un|una|la|el)? ?.{0,10}(query|regex|command|script|snippet|formula|consulta|comando) (that|to|for|which|que|para)\\b`),
  new RegExp(`\\b(example|ejemplo)s? (of|de|in|en) (?!.{0,20}(project|proyecto|work|trabajo|pipeline)).{0,20}\\b${THING}\\b`),
  new RegExp(`\\b(this|following|este|esta|siguiente) ${THING}\\b`),
];

/** True when normalized `clean` asks the chat to write, explain or run code. */
export const ordersCode = (clean) => ORDERS.some((r) => r.test(normalize(clean)));
