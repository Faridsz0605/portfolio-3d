// Fuente de los datos: CV.md (CV-eng.md manda si difieren). Edita ambos idiomas a la vez.
const site = {
  locale: "es",
  htmlLang: "es",
  ogLocale: "es_CO",
  siteName: "Farid Sayago — Data Engineer",
  name: "Farid Sayago",
  role: "Data Engineer",
  seo: {
    home: {
      title: "Farid Sayago — Data Engineer | Portafolio",
      description:
        "Farid Sayago es Data Engineer en Bogotá, Colombia. Construye pipelines ETL/ELT, modelos de datos y BI sobre Snowflake, Databricks, Azure y AWS.",
    },
    blog: {
      title: "Blog — Farid Sayago, Data Engineer",
      description:
        "Notas sobre ingeniería de datos, MLOps, Python e infraestructura en la nube.",
    },
    services: {
      title: "Servicios — Farid Sayago, Data Engineer",
      description:
        "Aplicaciones a la medida y automatización de procesos: dashboards, APIs de datos, ETL/ELT, reportes automáticos y agentes de IA.",
    },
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
    work: "Proyectos",
    experience: "Experiencia",
    stack: "Stack",
    certifications: "Certificaciones",
    services: "Servicios",
    blog: "Blog",
    contact: "Contacto",
  },
  hero: {
    eyebrow: "Data Engineer · Bogotá, Colombia",
    tagline: "Data Engineer · BI Engineer · Snowflake · Databricks · Azure · AWS",
    profile: [
      "Soy data engineer con más de 2 años construyendo pipelines ETL/ELT, modelos de datos y BI. En Arbex ayudo a migrar bases de datos on-premise de SQL Server a Snowflake con un equipo en India, y trabajamos los sprints en Azure DevOps.",
      "Muevo datos con Azure Data Factory, Dataflows y Power Query, y los proceso con Python (Pandas, Polars, Dask). He trabajado con más de 24M de registros para varios equipos, sobre todo de BI. Me importan la calidad y el gobierno de datos, y uso agentes de IA a diario. Tengo las certificaciones Microsoft DP-700 y AWS SAA-C03.",
    ],
    ctaWork: "Ver mi trabajo",
    ctaContact: "Escríbeme",
    ctaCv: "Descargar CV",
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
      },
      {
        id: "crm-ingestion",
        title: "Ingesta de CRMs para BI",
        org: "Arbex",
        problem:
          "Los datos de los CRMs internos no estaban modelados ni disponibles para los equipos de CMI y BI.",
        pipeline: [
          "Power Apps / Power Automate",
          "Python",
          "Azure Data Factory",
          "Snowflake",
          "BI",
        ],
        stack: ["Power Apps", "Power Automate", "Python", "Azure Data Factory", "Snowflake"],
        result:
          "Los datos de los CRMs se cargan solos y llegan modelados a CMI y BI.",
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
      },
      {
        id: "foreign-trade",
        title: "Pipeline de comercio exterior colombiano",
        org: "Universidad Santo Tomás",
        problem:
          "Los investigadores necesitaban más de 100 GB de datos de comercio exterior colombiano en un formato que pudieran analizar.",
        pipeline: ["Extracción", "Transformación", "Carga"],
        stack: ["Python", "Técnicas de big data"],
        result:
          "Un pipeline ETL funcional sobre todo el conjunto de datos, que alimentó la investigación que coescribí sobre inflación y alimentación en Colombia.",
      },
    ],
  },
  experience: {
    kicker: "Experiencia",
    title: "Dónde he trabajado",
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
        logo: "/images/logo1.svg",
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
      { id: "ingest", name: "Ingesta e integración", items: ["Azure Data Factory", "Power Automate", "Dataflows", "Power Query / M", "APIs"] },
      { id: "process", name: "Procesamiento", items: ["Python", "Pandas", "Polars", "Dask", "SQL", "T-SQL"] },
      { id: "store", name: "Almacenamiento y modelado", items: ["Snowflake", "Databricks", "SQL Server", "Data Warehouse", "Lakehouse", "Modelado OLAP / OLTP"] },
      { id: "quality", name: "Calidad y gobierno", items: ["Calidad de datos (DQ)", "Gobierno de datos"] },
      { id: "cloud", name: "Cloud y DevOps", items: ["AWS", "Azure", "Azure DevOps", "Docker", "k3s", "Terraform", "GitHub Actions", "CI/CD", "Git"] },
      { id: "bi", name: "BI", items: ["Power BI", "DAX", "Power Apps", "Excel"] },
      { id: "ai", name: "IA", items: ["Workflows multi-agente", "Claude Code"] },
    ],
  },
  certifications: {
    kicker: "Certificaciones",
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
        detail: "Economía",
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
    title: "Aplicaciones y automatización, hechas para mantenerse",
    intro:
      "Dos líneas de trabajo para equipos que necesitan que los datos hagan algo: aplicaciones a la medida y automatización de los procesos manuales que las rodean.",
    labels: {
      deliverables: "Qué recibes",
      stack: "Stack",
      engagement: "Modalidad",
      cta: "Hablemos",
      planned: "Planeado",
    },
    page: {
      kicker: "Servicios",
      title: "Servicios",
    },
  },
  contact: {
    kicker: "Contacto",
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
      "services-apps": "Servicios: aplicaciones",
      "services-automation": "Servicios: automatización de procesos",
    },
  },
  footer: {
    tagline: "Data Engineer · Bogotá, Colombia",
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
