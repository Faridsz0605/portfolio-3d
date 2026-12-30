// The public half of the chat agent's knowledge: the site's own content as short
// chunks, written to agent-index.json on every build. Keywords are bilingual so a
// question finds its chunk even when it mixes languages.
import { loaders } from "virtual:posts";

import { content } from "../i18n/content.js";
import { LOCALES, localePath } from "../i18n/paths.js";
import { getBlogPosts } from "../lib/blog.js";
import { flatServices } from "../lib/services.js";

const KEYWORDS = {
  profile: "background senior junior seniority different unique diferente diferencia destaca strength strengths fortaleza fortalezas who about profile bio location located based quien perfil ubicacion vive ciudad resumen",
  metrics: "achieve achieved achievement achievements accomplishment accomplishments impact logro logros logrado impacto resultados years experience records data countries hours anos experiencia registros datos paises horas",
  experience: "background career industry industries sector sectores industria trayectoria trabajar trabajos previous before past anterior anteriores experience work worked working job role company employer employed experiencia trabajo trabaja trabajando trabajado empleo empleado empresa cargo rol led lead leadership liderado liderazgo",
  current: "current currently now today actual actualmente hoy",
  project: "achievement achievements accomplishment accomplishments logro logros logrado project projects case built build proyecto proyectos caso construido construyo pipeline",
  services: "artificial intelligence inteligencia ia ai freelance freelancer remote remotely remoto independiente consultor consultant service services offer hire help need team automate automation servicio servicios ofrece ofreces contratar ayuda ayudar ayudarme automatizar automatizacion necesito equipo",
  stack: "code coding programmer programa programar programado programador codigo escribe consulta consultas programming programacion lenguaje lenguajes cloud nube stack tools tool technology technologies skills herramientas tecnologias habilidades maneja domina",
  certifications: "certification certifications certified certificate certificaciones certificacion certificado",
  education: "education study studied degree university estudios estudio estudiado educacion carrera universidad universitario titulo",
  languages: "language languages speak speaks english spanish german idioma idiomas habla ingles espanol aleman",
  approach: "approach process way method quality documentation como forma proceso metodo calidad documentacion",
  contact: "freelance remote remotely remoto available disponible buscando contact reach touch email write message linkedin github cv resume hire open opportunity opportunities download contacto contactar correo escribir escribirle contratar hoja vida abierto oportunidades descargar",
  posts: "blog note notes post article wrote writing nota notas articulo escribio",
};

const POST_CHARS = 1800;

const chunksFor = async (lang) => {
  const { t, services } = content[lang];
  const at = (path) => localePath(path, lang);
  const chunk = (id, url, title, kinds, text, extra = []) => ({
    id,
    locale: lang,
    url,
    title,
    keywords: [...kinds.split(" ").flatMap((k) => KEYWORDS[k].split(" ")), ...extra],
    text,
  });
  const list = (items) => items.join("; ");

  const posts = await Promise.all(
    getBlogPosts(lang).map(async (p) => {
      const body = (await loaders[`${lang}/${p.slug}`]()).default.trim();
      return chunk(`post:${p.slug}`, at(`/blog/${p.slug}`), p.title, "posts", `${p.description}\n${body.slice(0, POST_CHARS)}`, p.tags);
    }),
  );

  return [
    chunk("profile", at("/about"), t.about.title, "profile", `${t.name}, ${t.hero.eyebrow}.\n${t.hero.profile.join("\n")}`),
    chunk("metrics", at("/about"), t.about.experience, "metrics", list(t.metrics.map((m) => `${m.label}: ${m.value}${m.suffix}`))),
    ...t.experience.items.map((x, i) =>
      chunk(
        `experience:${x.id}`,
        at("/#experience"),
        `${x.title}, ${x.company}`,
        i === 0 ? "experience current" : "experience",
        `${x.title} · ${x.company} · ${x.place} · ${x.date}\n${x.points.join("\n")}`,
      ),
    ),
    ...t.work.projects.map((p) =>
      chunk(
        `project:${p.id}`,
        at(`/work/${p.id}`),
        p.title,
        "project",
        `${p.org}. ${p.problem}\n${p.role.join(" ")}\n${p.pipeline.join(" -> ")}\n${p.decisions.join(" ")}\n${p.result}\nStack: ${p.stack.join(", ")}`,
        p.stack,
      ),
    ),
    chunk(
      "services",
      at("/services"),
      t.services.kicker,
      "services",
      `${t.services.intro}\n${list(flatServices(services).map((s) => `${s.title}: ${s.problem}`))}`,
    ),
    ...flatServices(services).map((s) =>
      chunk(
        `service:${s.id}`,
        at(`/services#${s.id}`),
        s.title,
        "services",
        `${s.problem}\n${t.services.labels.deliverables}: ${list(s.deliverables)}\n${t.services.labels.engagement}: ${services.engagements[s.engagement]}\nStack: ${s.stack.join(", ")}`,
        s.stack,
      ),
    ),
    ...t.stack.layers.map((l) =>
      chunk(`stack:${l.id}`, at("/#stack"), `${t.stack.kicker}: ${l.name}`, "stack", l.items.join(", "), l.items),
    ),
    chunk(
      "certifications",
      at("/#certifications"),
      t.certifications.kicker,
      "certifications",
      t.certifications.groups.map((g) => `${g.issuer} (${g.years}): ${list(g.items)}`).join("\n"),
      t.certifications.groups.map((g) => g.issuer),
    ),
    chunk(
      "education",
      at("/#education"),
      t.education.title,
      "education",
      t.education.items.map((x) => `${x.detail}, ${x.name}, ${x.place} (${x.date})`).join("\n"),
    ),
    chunk("languages", at("/about"), t.education.languagesTitle, "languages", list(t.education.languages.map((l) => `${l.name}: ${l.level}`))),
    chunk("approach", at("/about"), t.approach.kicker, "approach", t.approach.items.map((i) => `${i.title}: ${i.desc}`).join("\n")),
    chunk(
      "contact",
      at("/#contact"),
      t.contact.kicker,
      "contact",
      `${t.contact.intro}\n${t.social.map((s) => `${s.name}: ${s.link.replace("mailto:", "")}`).join("\n")}\n${t.cv.label}: ${t.cv.href}`,
    ),
    ...posts,
  ];
};

export const buildAgentIndex = async () =>
  JSON.stringify({ chunks: (await Promise.all(LOCALES.map(chunksFor))).flat() });
