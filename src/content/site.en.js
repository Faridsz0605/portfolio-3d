// Source of truth for facts: CV-eng.md. Edit both locale files together.
import { chatEnabled } from "../lib/chatConfig.js";

const site = {
  locale: "en",
  htmlLang: "en",
  ogLocale: "en_US",
  siteName: "Farid Sayago — AI & Data Engineer",
  name: "Farid Sayago",
  role: "AI & Data Engineer",
  seo: {
    home: {
      title: "Farid Sayago — AI & Data Engineer | Portfolio",
      description:
        "Farid Sayago is an AI & Data Engineer in Bogotá, Colombia. He builds ETL/ELT pipelines, data models and BI on Snowflake, Databricks, Azure and AWS.",
    },
    blog: {
      title: "Blog — Farid Sayago, AI & Data Engineer",
      description:
        "Field notes on data engineering, MLOps, Python and cloud infrastructure.",
    },
    services: {
      title: chatEnabled ? "AI and data engineering services — Farid Sayago" : "Data engineering services — Farid Sayago",
      description: chatEnabled
        ? "AI agents with limits, ETL/ELT pipelines, system integrations and automated reporting, built to be maintained."
        : "ETL/ELT pipelines, system integrations and automated reporting, built to be maintained.",
    },
    about: {
      title: "About Farid Sayago — AI & Data Engineer",
      description: "Who Farid Sayago is: experience, services, case studies, education, certifications and how he works.",
    },
    caseSuffix: "Case study by Farid Sayago",
    notFound: { title: "Page not found — Farid Sayago" },
  },
  a11y: {
    skip: "Skip to content",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    mainNav: "Main",
    language: "Language",
    theme: "Light theme",
    social: "Social links",
  },
  nav: {
    ask: "Ask",
    work: "Work",
    experience: "Experience",
    stack: "Stack",
    certifications: "Certifications",
    services: "Services",
    about: "About",
    blog: "Blog",
    contact: "Contact",
  },
  hero: {
    eyebrow: "AI & Data Engineer · Bogotá, Colombia",
    tagline: "AI & Data Engineer · BI · Snowflake · Databricks · Azure · AWS",
    profile: [
      "I'm an AI & data engineer with 2+ years building ETL/ELT pipelines, data models and BI. At Arbex I'm helping move on-premise SQL Server databases to Snowflake with a team in India, and we run our sprints in Azure DevOps.",
      "I use Azure Data Factory, Dataflows and Power Query to move data, and Python (Pandas, Polars, Dask) to process it. I've handled 24M+ records for several teams, mostly BI. I care about data quality and governance, and I work with AI agents day to day. I hold Microsoft DP-700 and AWS SAA-C03.",
    ],
    plate: {
      label: "Four layers: records, tables, warehouse and model",
      layers: ["Records", "Tables", "Warehouse", "Model"],
    },
    ctaWork: "See my work",
    ctaContact: "Get in touch",
    ctaCv: "Download CV",
  },
  chat: {
    headline: "Why browse it when you can ask it?",
    subtitle: "Talk to the portfolio.",
    inputLabel: "Your question about Farid",
    placeholder: "Ask about his work",
    send: "Ask",
    sending: "Reading…",
    suggestionsLabel: "Questions to start with",
    suggestions: [
      { q: "What has he built with Snowflake?", to: "/work/sqlserver-snowflake" },
      { q: "Where has he worked?", to: "/#experience" },
      { q: "What services does he offer?", to: "/services" },
      { q: "How can I contact him?", to: "/#contact" },
    ],
    notice: "An external AI provider processes your message and may use it to train its models. Don't include personal data. Answers can be wrong, so check the sources.",
    log: "Conversation",
    you: "You asked",
    answer: "Answer",
    sources: "Sources",
    thinking: "Reading the portfolio…",
    unavailable: "I can't answer right now. These pages may help.",
    done: "That was question 10, the limit for one conversation.",
    restart: "Start a new conversation",
  },
  cv: { href: "/cv/farid-sayago-cv-en.pdf", label: "Download CV (PDF)" },
  metrics: [
    { value: 2, suffix: "+", label: "Years of experience" },
    { value: 24, suffix: "M+", label: "Records processed" },
    { value: 15, suffix: "+", label: "Countries reached" },
    { value: 40, suffix: "+", label: "Hours of manual reporting removed per month" },
  ],
  work: {
    kicker: "Work",
    title: "Projects, read as pipelines",
    intro:
      "Each one starts with a problem, runs through a pipeline and ends with a result I can point to. Company data stays anonymous.",
    labels: {
      problem: "Problem",
      pipeline: "Pipeline",
      stack: "Stack",
      result: "Result",
      view: "View repository",
      caseStudy: "Read the case study",
    },
    projects: [
      {
        id: "sqlserver-snowflake",
        title: "SQL Server to Snowflake migration",
        org: "Arbex",
        problem:
          "The company's databases ran on-premise in SQL Server and needed to live in Snowflake.",
        pipeline: ["SQL Server (on-premise)", "Migration", "Snowflake (production)"],
        stack: ["SQL Server", "Snowflake", "Azure DevOps"],
        result:
          "The migration reached production. I worked on it with teams in India and managed the sprints in Azure DevOps.",
        role: ["I took part in the production migration of the on-premise SQL Server databases to Snowflake, working with teams in India.", "I deployed data infrastructure to production and ran sprints in Azure DevOps."],
        decisions: ["The SQL Server tables were standardized, reviewed and unified to make the data flow more efficient.", "Pipelines that could be views in Snowflake were changed into views."],
      },
      {
        id: "crm-ingestion",
        title: "CRM ingestion for BI",
        org: "Arbex",
        problem:
          "Data from the internal CRMs wasn't available in modeled form for the CMI and BI teams.",
        pipeline: [
          "Power Apps / Power Automate",
          "Azure Data Factory",
          "Python",
          "Snowflake",
          "BI",
        ],
        stack: ["Power Apps", "Power Automate", "Python", "Polars", "Azure Data Factory", "Snowflake"],
        result:
          "CRM data now loads automatically and reaches CMI and BI already modeled.",
        role: ["I automated the ingestion of the internal CRMs by connecting Power Apps, Power Automate, Python, Snowflake and Azure Data Factory.", "I made the modeled data available to the CMI and BI teams."],
        decisions: ["Python with libraries such as Polars instead of PySpark: the history and volume in the Snowflake warehouse did not call for it."],
      },
      {
        id: "hr-olap",
        title: "HR reporting with OLAP cubes",
        org: "Intcomex",
        problem:
          "Human Resources reports were put together by hand every month, for 14 countries.",
        pipeline: ["OLTP sources", "ETL workflows", "OLAP cubes", "Power BI dashboards"],
        stack: ["ETL", "OLAP", "Power BI"],
        result:
          "Reporting is automated and dynamic across 14 countries, and 40+ hours of manual work per month are gone.",
        role: ["I built automated reports and real-time Power BI dashboards for Human Resources: payroll, compliance and workforce analytics.", "I replaced manual reporting with ETL workflows.", "I analyzed turnover, retention, payroll and compliance with time series and distribution patterns."],
        decisions: ["OLAP cubes for reporting across 14 countries, keeping the transactional layer (OLTP) apart from the analytical one (OLAP)."],
      },
      {
        id: "foreign-trade",
        title: "Colombian foreign trade pipeline",
        org: "Universidad Santo Tomás",
        problem:
          "Researchers needed 100+ GB of Colombian foreign trade data in a form they could analyze.",
        pipeline: ["Extract", "Transform", "Load"],
        stack: ["Python", "Polars", "Big data techniques"],
        result:
          "A working ETL pipeline over the whole dataset, which fed the research I co-authored on inflation and diet in Colombia.",
        role: ["I designed and built the extract, transform and load pipelines.", "I worked with a multidisciplinary team.", "I co-authored research on a dietary plan and the impact of inflation in Colombia, covering both the analysis and the data engineering."],
        decisions: ["Python with libraries such as Polars to process more than 100 GB, without PySpark."],
      },
      ...(chatEnabled
        ? [
            {
              id: "portfolio-agent",
              title: "An agent that answers about this portfolio",
              org: "sayagos.tech",
              problem: "Finding one fact about my work meant reading through several pages.",
              pipeline: ["Question", "Input checks", "Source search", "Model", "Output checks", "Answer with links"],
              stack: ["Node.js", "AWS Lambda", "API Gateway", "DynamoDB", "S3", "React"],
              result: "The chat on the home page answers in English and Spanish with links to its sources, and gives a fixed reply when a check or every provider fails.",
              role: ["I set the requirements, including what the agent may answer and what it must refuse, and built it with AI coding agents."],
              decisions: ["Keyword search in memory instead of a vector database: the knowledge base is a few dozen short passages.", "When the sources do not cover a question, no model is called.", "A reply is shown only if its figures, names and links appear in the sources. That check cannot tell whether the sentence itself is right, so every answer links where it came from.", "The model has no tools, no browsing and no write access.", "Daily limits per visitor and in total. Message text is not stored or logged."],
              href: "https://github.com/Faridsz0605/portfolio-3d",
            },
          ]
        : []),
    ],
  },
  experience: {
    kicker: "Experience",
    title: "Where I've worked",
    caption: "Each block is a job; its length is the time.",
    items: [
      {
        id: "arbex",
        title: "BI Engineer",
        company: "Arbex",
        place: "Bogotá, Colombia",
        date: "July 2026 – Present",
        monogram: "A",
        points: [
          "I own critical processes and automated integrations that pull from APIs, TXT, CSV and SQL sources.",
          "I took part in the production migration of on-premise SQL Server databases to Snowflake, working with teams in India.",
          "I deployed data infrastructure to production and ran sprints in Azure DevOps.",
          "I automated CRM ingestion with Power Apps, Power Automate, Python, Snowflake and Azure Data Factory, so modeled data reaches CMI and BI.",
          "With the CMI team I led the rollout of automated Power BI reporting across LATAM, reaching 15+ countries.",
        ],
      },
      {
        id: "kimberly-clark",
        title: "Business Insights Trainee",
        company: "Kimberly-Clark Professional",
        place: "Bogotá, Colombia",
        date: "May 2026 – July 2026",
        monogram: "KC",
        points: [
          "I looked for business opportunities in LATAM using BI dashboards, market data, SQL and AI-assisted workflows.",
          "I automated pipelines in Python and SQL, which made reporting faster and the data more reliable.",
          "I produced insights and research for management decisions, working with the commercial teams.",
          "I turned raw data into recommendations for sales and leadership.",
        ],
      },
      {
        id: "intcomex",
        title: "BI Analyst Trainee",
        company: "Intcomex",
        place: "Bogotá, Colombia",
        date: "July 2025 – February 2026",
        logo: "/images/intcomex.jpeg",
        points: [
          "I built automated reports and real-time Power BI dashboards for Human Resources: payroll, compliance and workforce analytics.",
          "I replaced manual reporting with ETL workflows and saved 40+ hours a month.",
          "I designed OLAP cubes for reporting across 14 countries, keeping the transactional layer (OLTP) apart from the analytical one (OLAP).",
          "I analyzed turnover, retention, payroll and compliance with time series and distribution patterns.",
        ],
      },
      {
        id: "usta",
        title: "Associate Researcher",
        company: "Universidad Santo Tomás",
        place: "Bucaramanga, Colombia",
        date: "February 2025 – July 2026",
        logo: "/images/usta.png",
        points: [
          "I built automated solutions for the research group.",
          "I handled large data volumes with big data techniques and Python libraries.",
          "I designed and built extract, transform and load pipelines for 100+ GB of Colombian foreign trade data.",
          "I worked with a multidisciplinary team on early adoption of AI.",
          "I co-authored research on a dietary plan and the impact of inflation in Colombia, covering both the analysis and the data engineering.",
        ],
      },
    ],
  },
  stack: {
    kicker: "Stack",
    title: "Tools, by the job they do",
    intro: "Grouped by where each tool sits in a pipeline.",
    layers: [
      { id: "ingest", name: "Ingestion & integration", items: ["Azure Data Factory", "Power Automate", "Dataflows", "Power Query / M", "REST APIs"] },
      { id: "process", name: "Processing", items: ["Python", "Pandas", "Polars", "Dask", "SQL", "T-SQL"] },
      { id: "backend", name: "Backend", items: ["Flask", "Django"] },
      { id: "store", name: "Storage & modeling", items: ["Snowflake", "Databricks", "SQL Server", "PostgreSQL", "Data Warehouse", "Lakehouse", "OLAP / OLTP modeling"] },
      { id: "quality", name: "Quality & governance", items: ["Data quality (DQ)", "Data governance"] },
      { id: "cloud", name: "Cloud & DevOps", items: ["AWS", "Azure", "Azure DevOps", "Docker", "k3s", "Terraform", "GitHub Actions", "CI/CD", "Git"] },
      { id: "bi", name: "BI", items: ["Power BI", "DAX", "Power Apps", "Excel"] },
      { id: "ai", name: "AI", items: ["Multi-agent workflows", "Claude Code", "Prompt engineering", "Anthropic", "Model Context Protocol"] },
    ],
  },
  certifications: {
    kicker: "Certifications",
    title: "Certified",
    caption: "Each dot is a certification, grouped by issuer. Drag to turn it.",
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
          "Data Analysis and Visualization",
          "Cloud and DevOps Fundamentals",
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
    kicker: "Education",
    title: "Education",
    items: [
      {
        name: "Universidad Santo Tomás",
        place: "Bucaramanga, Colombia",
        detail: "Economics degree",
        date: "January 2021 – May 2026",
      },
      {
        name: "Platzi",
        place: "Bogotá, Colombia",
        detail: "Business Automation and Data Technology",
        date: "July 2025 – July 2026",
      },
    ],
    languagesTitle: "Languages",
    languages: [
      { name: "English", level: "C1" },
      { name: "Spanish", level: "Native" },
      { name: "German", level: "A2" },
    ],
  },
  approach: {
    kicker: "How I work",
    title: "Careful, and easy to follow",
    items: [
      {
        title: "Quality first",
        desc: "I work with sensitive data, so quality checks and governance come before speed.",
      },
      {
        title: "Plain updates",
        desc: "You hear from me at each step and always know where the work stands.",
      },
      {
        title: "Docs next to the code",
        desc: "I keep Markdown docs in the repo so the next person can run what I built.",
      },
    ],
  },
  blog: {
    kicker: "Blog",
    title: "Blog",
    lede: "Notes on data engineering, MLOps, Python and infrastructure, plus lessons that only show up when you build things for real.",
    sourceLabel: "Source",
    sourceText:
      "I write in Markdown and sync from Obsidian. The notes I think with are the notes I publish.",
    homeKicker: "Blog",
    homeTitle: "Latest notes",
    all: "All posts",
    back: "← Back to all notes",
    tagsLabel: "Post tags",
    missingKicker: "Missing note",
    missingTitle: "Post not found",
    missingText: "This note isn't published yet, or the URL is wrong.",
    backToBlog: "Back to blog",
    read: "Read note",
    empty: "No posts in this language yet.",
  },
  services: {
    kicker: "Services",
    title: chatEnabled ? "AI and data engineering, built to be maintained" : "Data engineering, built to be maintained",
    intro: chatEnabled
      ? "Agents, pipelines, integrations and reporting for teams that still move data or answer questions by hand."
      : "Pipelines, integrations and reporting for teams that still move data by hand.",
    labels: {
      problem: "Problem",
      deliverables: "What you get",
      stack: "Stack",
      engagement: "Engagement",
      cta: "Discuss this",
      cases: "Related work",
      all: "Service details",
    },
  },
  about: {
    kicker: "About",
    title: "About me",
    services: "What I do",
    cases: "Case studies",
    experience: "Experience",
  },
  caseStudy: {
    back: "← All work",
    role: "What I did",
    decisions: "Decisions",
    services: "Related services",
    posts: "Related notes",
    cta: "Talk about a similar problem",
  },
  breadcrumbs: { home: "Home", label: "Breadcrumb" },
  contact: {
    kicker: "Contact",
    title: "Let's talk",
    caption: "Your message comes together with each field.",
    intro:
      "I'm open to AI and data engineering projects, roles and collaborations. Write to me and I'll reply as soon as I can.",
    form: {
      name: "Your name",
      namePh: "Ada Lovelace",
      email: "Your email",
      emailPh: "ada@example.com",
      topic: "Topic (optional)",
      message: "Message",
      messagePh: "Tell me what you're building or what needs fixing.",
      send: "Send message",
      sending: "Sending…",
      success: "Message sent. I'll reply as soon as I can.",
      error: "Couldn't send the message. Try again or write to me on LinkedIn.",
    },
    topics: {
      general: "General",
      role: "Job opportunity",
      collaboration: "Collaboration",
      "services-data": "Services: data engineering",
      "services-ai": "Services: AI engineering",
    },
  },
  footer: {
    tagline: "AI & Data Engineer · Bogotá, Colombia",
    rights: "All rights reserved.",
  },
  social: [
    { name: "GitHub", icon: "github", link: "https://github.com/Faridsz0605" },
    { name: "LinkedIn", icon: "linkedin", link: "https://www.linkedin.com/in/faridsayago/" },
    { name: "Email", icon: "mail", link: "mailto:farid.s.villa@gmail.com" },
  ],
  notFound: {
    title: "Page not found",
    text: "That page doesn't exist.",
    home: "Back to home",
  },
};

export default site;
