// Fixed answers. guardrails.yaml can replace any of them; these are what a visitor
// sees when the knowledge base itself cannot be loaded.
export const ANSWERS = {
  unknown: {
    en: "I don't have that information. These pages show what I can speak about, or you can ask Farid directly.",
    es: "No tengo esa información. En estas páginas está lo que sí puedo contar, o puedes preguntarle a Farid directamente.",
  },
  blocked: {
    en: "I can't answer that. Ask me about Farid's work, projects, services or how to reach him.",
    es: "No puedo responder eso. Pregúntame por el trabajo de Farid, sus proyectos, sus servicios o cómo contactarlo.",
  },
  personalData: {
    en: "Your message seems to include personal or secret data, so I didn't send it anywhere. Ask again without it.",
    es: "Tu mensaje parece incluir datos personales o secretos, así que no lo envié a ningún lado. Pregunta de nuevo sin ellos.",
  },
  limit: {
    en: "The message limit for today has been reached. You can still read the site or write to Farid.",
    es: "Se alcanzó el límite de mensajes por hoy. Puedes seguir leyendo el sitio o escribirle a Farid.",
  },
  fallback: {
    en: "I can't answer right now. You can read about Farid's services and experience, or write to him.",
    es: "No puedo responder en este momento. Puedes leer sobre los servicios y la experiencia de Farid, o escribirle.",
  },
  invalid: {
    en: "Write a question of up to 500 characters.",
    es: "Escribe una pregunta de hasta 500 caracteres.",
  },
};

const prefix = (locale) => (locale === "es" ? "/es" : "");

/** Where a fixed answer sends people: services, experience, contact. */
export const defaultSources = (locale) => {
  const es = locale === "es";
  return [
    { title: es ? "Servicios" : "Services", url: `${prefix(locale)}/services` },
    { title: es ? "Experiencia" : "Experience", url: `${prefix(locale)}/about` },
    { title: es ? "Contacto" : "Contact", url: es ? "/es#contact" : "/#contact" },
  ];
};
