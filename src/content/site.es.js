// Fuente de los datos: CV.md (CV-eng.md manda si difieren). Edita ambos idiomas a la vez.
import { chatEnabled } from "../lib/chatConfig.js";

const site = {
  locale: "es",
  htmlLang: "es",
  ogLocale: "es_CO",
  siteName: "Farid Sayago — AI & Data Engineer",
  name: "Farid Sayago",
  role: "AI & Data Engineer",
  seo: {
    home: {
      title: "Farid Sayago — AI & Data Engineer | Portafolio",
      description:
        "Farid Sayago es AI & Data Engineer en Bogotá, Colombia. Construye pipelines ETL/ELT, modelos de datos y BI sobre Snowflake, Databricks, Azure y AWS.",
    },
    blog: {
      title: "Notas — Farid Sayago, AI & Data Engineer",
      description:
        "Notas sobre ingeniería de datos, MLOps, Python e infraestructura en la nube.",
    },
    services: {
      title: chatEnabled ? "Servicios de ingeniería de IA y datos — Farid Sayago" : "Servicios de ingeniería de datos — Farid Sayago",
      description: chatEnabled
        ? "Agentes de IA con límites, pipelines ETL/ELT, integraciones entre sistemas y reportería automática, hechos para mantenerse."
        : "Pipelines ETL/ELT, integraciones entre sistemas y reportería automática, hechos para mantenerse.",
    },
    about: {
      title: "Sobre Farid Sayago — AI & Data Engineer",
      description: "Quién es Farid Sayago: experiencia, servicios, casos, educación, certificaciones y forma de trabajo.",
    },
    caseSuffix: "Caso de Farid Sayago",
    notFound: { title: "Página no encontrada — Farid Sayago" },
  },
  a11y: {
    skip: "Saltar al contenido",
    menuOpen: "Abrir menú",
    menuClose: "Cerrar menú",
    mainNav: "Principal",
    language: "Idioma",
    theme: "Tema claro",
    social: "Redes",
  },
  nav: {
    ask: "Preguntar",
    work: "Proyectos",
    experience: "Experiencia",
    stack: "Stack",
    certifications: "Certificaciones",
    services: "Servicios",
    about: "Sobre mí",
    blog: "Blog",
    contact: "Contacto",
  },
  hero: {
    eyebrow: "AI & Data Engineer · Bogotá, Colombia",
    tagline: "AI & Data Engineer · BI · Snowflake · Databricks · Azure · AWS",
    profile: [
      "Soy AI & Data Engineer, con más de 2 años construyendo pipelines ETL/ELT, modelos de datos y BI. En Arbex ayudo a migrar bases de datos on-premise de SQL Server a Snowflake con un equipo en India, y trabajamos los sprints en Azure DevOps.",
      "Muevo datos con Azure Data Factory, Dataflows y Power Query, y los proceso con Python (Pandas, Polars, Dask). He trabajado con más de 24M de registros para varios equipos, sobre todo de BI. Me importan la calidad y el gobierno de datos, y uso agentes de IA a diario. Tengo las certificaciones Microsoft DP-700 y AWS SAA-C03.",
    ],
    plate: {
      label: "Cuatro capas: registros, tablas, warehouse y modelo",
      layers: ["Registros", "Tablas", "Warehouse", "Modelo"],
    },
    ctaWork: "Ver mi trabajo",
    ctaContact: "Escríbeme",
    ctaCv: "Descargar CV",
  },
  chat: {
    headline: "¿Para qué verlo, si puedes preguntarle?",
    subtitle: "Habla con el portafolio.",
    inputLabel: "Tu pregunta sobre Farid",
    placeholder: "Tu pregunta",
    send: "Preguntar",
    sending: "Leyendo…",
    suggestionsLabel: "Preguntas para empezar",
    suggestions: [
      { q: "¿Qué ha construido con Snowflake?", to: "/work/sqlserver-snowflake" },
      { q: "¿Dónde ha trabajado?", to: "/#experience" },
      { q: "¿Qué servicios ofrece?", to: "/services" },
      { q: "¿Cómo lo contacto?", to: "/#contact" },
    ],
    notice: "Un proveedor externo de IA procesa tu mensaje y puede usarlo para entrenar sus modelos. No incluyas datos personales. Las respuestas pueden fallar, revisa las fuentes.",
    log: "Conversación",
    you: "Preguntaste",
    answer: "Respuesta",
    sources: "Fuentes",
    thinking: "Leyendo el portafolio…",
    unavailable: "No puedo responder en este momento. Estas páginas pueden servirte.",
    done: "Esa fue la pregunta 10, el límite de una conversación.",
    restart: "Empezar otra conversación",
  },
  cv: { href: "/cv/farid-sayago-cv-es.pdf", label: "Descargar CV (PDF)" },
  metrics: [
    { value: 2, suffix: "+", label: "Años de experiencia" },
    { value: 24, suffix: "M+", label: "Registros procesados" },
    { value: 15, suffix: "+", label: "Países alcanzados" },
    { value: 40, suffix: "+", label: "Horas mensuales de reportería manual eliminadas" },
  ],
  work: {
    kicker: "Proyectos",
    title: "Proyectos, vistos como pipelines",
    intro:
      "Cada uno parte de un problema, pasa por un pipeline y termina en un resultado concreto. Los datos de las empresas se mantienen anónimos.",
    labels: {
      problem: "Problema",
      pipeline: "Pipeline",
      stack: "Stack",
      result: "Resultado",
      view: "Ver repositorio",
      caseStudy: "Leer el caso",
    },
    projects: [
      {
        id: "sqlserver-snowflake",
        title: "Migración de SQL Server a Snowflake",
        org: "Arbex",
        problem:
          "Las bases de datos de la empresa estaban on-premise en SQL Server y debían pasar a Snowflake.",
        pipeline: ["SQL Server (on-premise)", "Migración", "Snowflake (producción)"],
        stack: ["SQL Server", "Snowflake", "Azure DevOps"],
        result:
          "La migración llegó a producción. Trabajé en ella con equipos en India y gestioné los sprints en Azure DevOps.",
        role: ["Participé en la migración a producción de las bases de datos on-premise de SQL Server a Snowflake, con equipos en India.", "Desplegué infraestructura de datos a producción y gestioné sprints en Azure DevOps."],
        decisions: ["Las tablas de SQL Server se homologaron, revisaron y unificaron para que el flujo de datos fuera más eficiente.", "Los pipelines que podían resolverse como vistas en Snowflake se cambiaron a vistas."],
      },
      {
        id: "crm-ingestion",
        title: "Ingesta de CRMs para BI",
        org: "Arbex",
        problem:
          "Los datos de los CRMs internos no estaban modelados ni disponibles para los equipos de CMI y BI.",
        pipeline: [
          "Power Apps / Power Automate",
          "Azure Data Factory",
          "Python",
          "Snowflake",
          "BI",
        ],
        stack: ["Power Apps", "Power Automate", "Python", "Polars", "Azure Data Factory", "Snowflake"],
        result:
          "Los datos de los CRMs se cargan solos y llegan modelados a CMI y BI.",
        role: ["Automaticé la ingesta de los CRMs internos conectando Power Apps, Power Automate, Python, Snowflake y Azure Data Factory.", "Dejé los datos modelados disponibles para los equipos de CMI y BI."],
        decisions: ["Python con librerías como Polars en lugar de PySpark: el histórico y el volumen del warehouse en Snowflake no lo exigían."],
      },
      {
        id: "hr-olap",
        title: "Reportería de RR. HH. con cubos OLAP",
        org: "Intcomex",
        problem:
          "Los reportes de Capital Humano se armaban a mano cada mes, para 14 países.",
        pipeline: ["Fuentes OLTP", "Workflows ETL", "Cubos OLAP", "Dashboards en Power BI"],
        stack: ["ETL", "OLAP", "Power BI"],
        result:
          "La reportería es automática y dinámica en 14 países, y se eliminaron más de 40 horas mensuales de trabajo manual.",
        role: ["Construí reportes automatizados y dashboards de Power BI en tiempo real para Capital Humano: nómina, cumplimiento y analítica laboral.", "Reemplacé la reportería manual con workflows ETL.", "Analicé rotación, retención, nómina y cumplimiento con series de tiempo y patrones de distribución."],
        decisions: ["Cubos OLAP para la reportería en 14 países, separando la capa transaccional (OLTP) de la analítica (OLAP)."],
      },
      {
        id: "foreign-trade",
        title: "Pipeline de comercio exterior colombiano",
        org: "Universidad Santo Tomás",
        problem:
          "Los investigadores necesitaban más de 100 GB de datos de comercio exterior colombiano en un formato que pudieran analizar.",
        pipeline: ["Extracción", "Transformación", "Carga"],
        stack: ["Python", "Polars", "Técnicas de big data"],
        result:
          "Un pipeline ETL funcional sobre todo el conjunto de datos, que alimentó la investigación que coescribí sobre inflación y alimentación en Colombia.",
        role: ["Diseñé y construí los pipelines de extracción, transformación y carga.", "Trabajé con un equipo multidisciplinario.", "Coescribí una investigación sobre un plan alimenticio y el impacto de la inflación en Colombia, desde el análisis y la ingeniería de datos."],
        decisions: ["Python con librerías como Polars para procesar más de 100 GB, sin PySpark."],
      },
      ...(chatEnabled
        ? [
            {
              id: "portfolio-agent",
              title: "Un agente que responde sobre este portafolio",
              org: "sayagos.tech",
              problem: "Encontrar un dato sobre mi trabajo obligaba a recorrer varias páginas.",
              pipeline: ["Pregunta", "Controles de entrada", "Búsqueda de fuentes", "Modelo", "Controles de salida", "Respuesta con enlaces"],
              stack: ["Node.js", "AWS Lambda", "API Gateway", "DynamoDB", "S3", "React"],
              result: "El chat de la portada responde en español y en inglés con enlaces a sus fuentes, y da una respuesta fija cuando falla un control o fallan todos los proveedores.",
              role: ["Definí los requisitos, incluido lo que el agente puede responder y lo que debe rechazar, y lo construí con agentes de código."],
              decisions: ["Búsqueda por palabras clave en memoria en lugar de una base vectorial: el conocimiento son unas decenas de textos cortos.", "Si las fuentes no cubren la pregunta, no se llama a ningún modelo.", "Una respuesta solo se muestra si sus cifras, nombres y enlaces están en las fuentes. Ese control no puede saber si la frase en sí es correcta, por eso cada respuesta enlaza de dónde salió.", "El modelo no tiene herramientas, navegación ni permisos de escritura.", "Límites diarios por visitante y en total. El texto de los mensajes no se guarda ni se registra."],
              href: "https://github.com/Faridsz0605/portfolio-3d",
            },
          ]
        : []),
    ],
  },
  experience: {
    kicker: "Experiencia",
    title: "Dónde he trabajado",
    caption: "Cada bloque es un trabajo; su largo es el tiempo.",
    items: [
      {
        id: "arbex",
        title: "BI Engineer",
        company: "Arbex",
        place: "Bogotá, Colombia",
        date: "Julio 2026 – Presente",
        monogram: "A",
        points: [
          "Soy responsable de procesos críticos e integraciones automatizadas desde fuentes como API, TXT, CSV y SQL.",
          "Participé en la migración a producción de bases de datos on-premise de SQL Server a Snowflake, con equipos en India.",
          "Desplegué infraestructura de datos a producción y gestioné sprints en Azure DevOps.",
          "Automaticé la ingesta de CRMs internos con Power Apps, Power Automate, Python, Snowflake y Azure Data Factory, para que los datos modelados lleguen a CMI y BI.",
          "Con el equipo de CMI lideré el despliegue de reportería automatizada en Power BI en LATAM, con impacto en más de 15 países.",
        ],
      },
      {
        id: "kimberly-clark",
        title: "Business Insights Trainee",
        company: "Kimberly-Clark Professional",
        place: "Bogotá, Colombia",
        date: "Mayo 2026 – Julio 2026",
        monogram: "KC",
        points: [
          "Analicé oportunidades comerciales en LATAM con dashboards de BI, datos de mercado, SQL y flujos de trabajo asistidos por IA.",
          "Automaticé pipelines con Python y SQL, y la reportería salió más rápida y los datos más confiables.",
          "Generé insights y entregables de investigación para decisiones directivas, junto con los equipos comerciales.",
          "Traduje datos crudos en recomendaciones para los equipos de ventas y liderazgo.",
        ],
      },
      {
        id: "intcomex",
        title: "BI Analyst Trainee",
        company: "Intcomex",
        place: "Bogotá, Colombia",
        date: "Julio 2025 – Febrero 2026",
        logo: "/images/intcomex.jpeg",
        points: [
          "Desarrollé reportes automatizados y dashboards de Power BI en tiempo real para Capital Humano: nómina, cumplimiento y analítica laboral.",
          "Reemplacé reportería manual con workflows ETL y ahorré más de 40 horas al mes.",
          "Diseñé cubos OLAP para reportería dinámica en 14 países, separando la capa transaccional (OLTP) de la analítica (OLAP).",
          "Analicé rotación, retención, nómina y cumplimiento con series de tiempo y patrones de distribución.",
        ],
      },
      {
        id: "usta",
        title: "Associate Researcher",
        company: "Universidad Santo Tomás",
        place: "Bucaramanga, Colombia",
        date: "Febrero 2025 – Julio 2026",
        logo: "/images/usta.png",
        points: [
          "Desarrollé soluciones automatizadas para el grupo de investigación.",
          "Trabajé con grandes volúmenes de datos usando técnicas de big data y librerías de Python.",
          "Diseñé y construí pipelines de extracción, transformación y carga para más de 100 GB de datos de comercio exterior colombiano.",
          "Trabajé con un equipo multidisciplinario en la adopción temprana de IA.",
          "Coescribí una investigación sobre un plan alimenticio y el impacto de la inflación en Colombia, desde el análisis y la ingeniería de datos.",
        ],
      },
    ],
  },
  stack: {
    kicker: "Stack",
    title: "Herramientas, según su función",
    intro: "Agrupadas por el lugar que ocupa cada una en un pipeline.",
    layers: [
      { id: "ingest", name: "Ingesta e integración", items: ["Azure Data Factory", "Power Automate", "Dataflows", "Power Query / M", "REST APIs"] },
      { id: "process", name: "Procesamiento", items: ["Python", "Pandas", "Polars", "Dask", "SQL", "T-SQL"] },
      { id: "backend", name: "Backend", items: ["Flask", "Django"] },
      { id: "store", name: "Almacenamiento y modelado", items: ["Snowflake", "Databricks", "SQL Server", "PostgreSQL", "Data Warehouse", "Lakehouse", "Modelado OLAP / OLTP"] },
      { id: "quality", name: "Calidad y gobierno", items: ["Calidad de datos (DQ)", "Gobierno de datos"] },
      { id: "cloud", name: "Cloud y DevOps", items: ["AWS", "Azure", "Azure DevOps", "Docker", "k3s", "Terraform", "GitHub Actions", "CI/CD", "Git"] },
      { id: "bi", name: "BI", items: ["Power BI", "DAX", "Power Apps", "Excel"] },
      { id: "ai", name: "IA", items: ["Workflows multi-agente", "Claude Code", "Prompt engineering", "Anthropic", "Model Context Protocol"] },
    ],
  },
  certifications: {
    kicker: "Certificaciones",
    caption: "Cada punto es una certificación, agrupada por quien la emite. Arrástrala para girarla.",
    title: "Certificado",
    groups: [
      { issuer: "Microsoft", years: "2026 – 2027", items: ["Microsoft Certified: Fabric Data Engineer Associate (DP-700)"] },
      {
        issuer: "AWS",
        years: "2026 – 2029",
        items: [
          "AWS Certified Solutions Architect Associate (SAA-C03)",
          "AWS Certified AI Practitioner",
          "AWS Certified Cloud Practitioner",
        ],
      },
      {
        issuer: "Platzi",
        years: "2025 – 2026",
        items: [
          "Data Engineer",
          "Data Scientist",
          "AI Software Engineer",
          "Análisis y Visualización de Datos",
          "Fundamentos de Cloud y DevOps",
        ],
      },
      {
        issuer: "IBM SkillsBuild",
        years: "2026",
        items: [
          "Python",
          "Machine Learning with Python",
          "Python for Data Science",
          "AI Fundamentals",
        ],
      },
    ],
  },
  education: {
    kicker: "Educación",
    title: "Educación",
    items: [
      {
        name: "Universidad Santo Tomás",
        place: "Bucaramanga, Colombia",
        detail: "Título en Economía",
        date: "Enero 2021 – Mayo 2026",
      },
      {
        name: "Platzi",
        place: "Bogotá, Colombia",
        detail: "Automatización de negocios y tecnología de datos",
        date: "Julio 2025 – Julio 2026",
      },
    ],
    languagesTitle: "Idiomas",
    languages: [
      { name: "Inglés", level: "C1" },
      { name: "Español", level: "Nativo" },
      { name: "Alemán", level: "A2" },
    ],
  },
  approach: {
    kicker: "Cómo trabajo",
    title: "Con cuidado y fácil de seguir",
    items: [
      {
        title: "Calidad primero",
        desc: "Trabajo con datos sensibles, así que la calidad y el gobierno van antes que la velocidad.",
      },
      {
        title: "Avances claros",
        desc: "Sabes de mí en cada paso y siempre ves en qué punto va el trabajo.",
      },
      {
        title: "Docs junto al código",
        desc: "Dejo documentación en Markdown en el repo para que la siguiente persona pueda ejecutar lo que construí.",
      },
    ],
  },
  blog: {
    kicker: "Blog",
    title: "Blog",
    lede: "Notas sobre ingeniería de datos, MLOps, Python e infraestructura, y lecciones que solo aparecen cuando construyes cosas de verdad.",
    sourceLabel: "Fuente",
    sourceText:
      "Escribo en Markdown y sincronizo desde Obsidian. Las notas con las que pienso son las que publico.",
    homeKicker: "Blog",
    homeTitle: "Últimas notas",
    all: "Todas las notas",
    back: "← Volver a todas las notas",
    tagsLabel: "Etiquetas",
    missingKicker: "Nota no encontrada",
    missingTitle: "Nota no encontrada",
    missingText: "Esta nota aún no está publicada, o la URL es incorrecta.",
    backToBlog: "Volver al blog",
    read: "Leer nota",
    empty: "Aún no hay notas en este idioma.",
  },
  services: {
    kicker: "Servicios",
    title: chatEnabled ? "Ingeniería de IA y datos, hecha para mantenerse" : "Ingeniería de datos, hecha para mantenerse",
    intro: chatEnabled
      ? "Agentes, pipelines, integraciones y reportería para equipos que todavía mueven datos o responden preguntas a mano."
      : "Pipelines, integraciones y reportería para equipos que todavía mueven datos a mano.",
    labels: {
      problem: "Problema",
      deliverables: "Qué recibes",
      stack: "Stack",
      engagement: "Modalidad",
      cta: "Hablemos de esto",
      cases: "Trabajo relacionado",
      all: "Detalle de los servicios",
    },
  },
  about: {
    kicker: "Sobre mí",
    title: "Sobre mí",
    services: "Qué hago",
    cases: "Casos",
    experience: "Experiencia",
  },
  caseStudy: {
    back: "← Todos los proyectos",
    role: "Qué hice",
    decisions: "Decisiones",
    services: "Servicios relacionados",
    posts: "Notas relacionadas",
    cta: "Hablemos de un problema parecido",
  },
  breadcrumbs: { home: "Inicio", label: "Ruta de navegación" },
  contact: {
    kicker: "Contacto",
    caption: "Tu mensaje se arma con cada campo.",
    title: "Hablemos",
    intro:
      "Estoy abierto a roles de data engineering y colaboraciones. Escríbeme y respondo apenas pueda.",
    form: {
      name: "Tu nombre",
      namePh: "Ada Lovelace",
      email: "Tu correo",
      emailPh: "ada@ejemplo.com",
      topic: "Tema (opcional)",
      message: "Mensaje",
      messagePh: "Cuéntame qué estás construyendo o qué hay que arreglar.",
      send: "Enviar mensaje",
      sending: "Enviando…",
      success: "Mensaje enviado. Respondo apenas pueda.",
      error: "No se pudo enviar el mensaje. Intenta de nuevo o escríbeme por LinkedIn.",
    },
    topics: {
      general: "General",
      role: "Oportunidad laboral",
      collaboration: "Colaboración",
      "services-data": "Servicios: ingeniería de datos",
      "services-ai": "Servicios: ingeniería de IA",
    },
  },
  footer: {
    tagline: "AI & Data Engineer · Bogotá, Colombia",
    rights: "Todos los derechos reservados.",
  },
  social: [
    { name: "GitHub", icon: "github", link: "https://github.com/Faridsz0605" },
    { name: "LinkedIn", icon: "linkedin", link: "https://www.linkedin.com/in/faridsayago/" },
    { name: "Email", icon: "mail", link: "mailto:farid.s.villa@gmail.com" },
  ],
  notFound: {
    title: "Página no encontrada",
    text: "Esa página no existe.",
    home: "Volver al inicio",
  },
};

export default site;
