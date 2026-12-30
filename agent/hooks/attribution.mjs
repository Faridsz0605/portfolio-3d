// Keeps each fact with its own project: a sentence that names a company, a project or a
// figure may only name the tools that some source uses together with it. It knows the
// site's chunks by their ids: stack:* lists the tools, experience:* and project:* say
// what was done where.
import { normalize, sentencesOf, terms, words } from "../text.mjs";
import { mentions } from "./before-input.mjs";

const idStarts = (...kinds) => (chunk) => kinds.some((kind) => chunk.id?.startsWith(`${kind}:`));
const GENERIC = new Set(["universidad", "university", "professional"]);
const unique = (list) => [...new Set(list)];

/** The tools the site lists, longest name first, so that "SQL Server" is read before "SQL". */
export const toolsIn = (chunks) =>
  unique(chunks.filter(idStarts("stack")).flatMap((c) => c.text.split(/,\s+/).map(normalize)))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

/** The tools `text` names. "SQL Server" does not count as "SQL", nor an AWS certificate as AWS. */
export const toolsNamed = (text, tools) => {
  let left = normalize(text).replace(/\baws (certified|saa)\b/g, " ");
  return tools.filter((tool) => {
    if (!mentions(left, tool)) return false;
    left = left.split(tool).join(" ");
    return true;
  });
};

/** Two-digit figures and longer, without years or certificate codes. */
const figures = (text) =>
  (normalize(text).replace(/\b(dp|saa|az|pl)-?\w*\d+\b/g, " ").match(/\d+/g) ?? []).filter((n) => n.length > 1 && !/^(19|20)\d\d$/.test(n));

// A verb that starts another thing he did: "participó en A y automatizó B".
const NEXT = /\s+(?:and|y|e)\s+(?=(?:also\s+|también\s+)?(?:(?:took|led|built|created|designed|developed|automated|replaced|deployed|saved|processed)\s|\p{L}{3,}(?:ó|ió)\s))/iu;

/** Sentences, cut again where they move on to another thing he did ("..., and", "y en"). */
export const clauses = (text) =>
  sentencesOf(text).flatMap((s) => s.split(/,\s+(?:and|y|e|while|mientras)\s+|\s+(?:and|y|e)\s+(?=(?:at|in|en)\s)/i))
    .flatMap((s) => s.split(NEXT))
    .filter(Boolean);

/**
 * The items of a clause that lists several projects ("a migration for A, a pipeline for B").
 * An item that names none stays with the one before it: "with Python, Polars".
 */
const itemsOf = (clause, { companies, projects }) => {
  const parts = clause.split(/,\s+(?:(?:and|y|e)\s+)?|\s+(?:and|y|e)\s+/i);
  const naming = (list) => parts.filter((part) => list.some((x) => x.about(part))).length;
  if (naming(companies) < 2 && naming(projects) < 2) return [clause];
  const names = (text) => [...companies, ...projects].some((x) => x.about(text));
  return parts.reduce((items, part) => {
    const last = items.at(-1);
    if (last === undefined || (names(part) && names(last))) return [...items, part];
    return [...items.slice(0, -1), `${last}, ${part}`];
  }, []);
};

/** What a clause can be about, each with a test for it and the texts that belong to it. */
const anchorsIn = (chunks, tools) => {
  const places = chunks.filter(idStarts("experience", "project"));
  const isTool = new Set(tools.flatMap((t) => words(t)));

  const companies = chunks.filter(idStarts("experience")).map((c) => {
    const names = words(c.title.split(", ").at(-1)).filter((w) => w.length > 3 && !GENERIC.has(w));
    const about = (text) => names.some((name) => mentions(normalize(text), name));
    return { about, own: places.filter((p) => p === c || about(p.text)) };
  });

  const projects = chunks.filter(idStarts("project")).map((c) => {
    const topic = terms(c.title).filter((t) => !isTool.has(t));
    const about = (text) => {
      const said = new Set(terms(text));
      return topic.filter((t) => said.has(t)).length >= 2;
    };
    // Its company did other things too, so only the sentences about this project count.
    return { about, own: [c], companies: companies.filter((x) => x.about(c.text)) };
  });
  return { companies, projects };
};

/** -> ["snowflake (100)"]: the tools that `answer` puts where no source has them. */
export const misplaced = (answer, chunks) => {
  const tools = toolsIn(chunks);
  if (!tools.length) return [];
  const anchors = anchorsIn(chunks, tools);
  const { companies, projects } = anchors;
  const places = chunks.filter(idStarts("experience", "project"));
  // Summaries and lists speak of several projects at once: there, only one sentence counts.
  const sentences = (list) => list.flatMap((c) => c.text.split("\n").flatMap(sentencesOf));
  const loose = sentences(chunks.filter((c) => !places.includes(c)));
  const jobs = sentences(chunks.filter(idStarts("experience")));

  return unique(
    clauses(answer).flatMap((c) => itemsOf(c, anchors)).flatMap((clause) => {
      const named = toolsNamed(clause, tools);
      const [at, on] = [companies, projects].map((list) => list.filter((x) => x.about(clause)));
      // A project done for one company, told as another's.
      const moved = at.length > 0 && on.length > 0 && !on.some((p) => !p.companies.length || p.companies.some((c) => at.includes(c)));
      const wrong = (about, own) => {
        const texts = [...own.map((c) => c.text), ...loose.filter(about)].map(normalize);
        return named.filter((tool) => !texts.some((text) => mentions(text, tool)));
      };
      return [
        ...(moved ? ["the project of another company"] : []),
        ...at.flatMap((a) => wrong(a.about, a.own)),
        ...on.flatMap((a) => wrong(a.about, [...a.own, ...jobs.filter(a.about).map((text) => ({ text }))])),
        ...figures(clause).flatMap((n) => {
          const about = (text) => figures(text).includes(n);
          return wrong(about, places.filter((c) => about(c.text))).map((tool) => `${tool} (${n})`);
        }),
      ];
    }),
  );
};
