// Source of truth for facts: CV-eng.md. Edit both locale files together.
const site = {
  locale: "en",
  htmlLang: "en",
  ogLocale: "en_US",
  siteName: "Farid Sayago — Data Engineer",
  name: "Farid Sayago",
  role: "Data Engineer",
  seo: {
    home: {
      title: "Farid Sayago — Data Engineer | Portfolio",
      description:
        "Farid Sayago is a Data Engineer in Bogotá, Colombia. He builds ETL/ELT pipelines, data models and BI on Snowflake, Databricks, Azure and AWS.",
    },
    blog: {
      title: "Blog — Farid Sayago, Data Engineer",
      description:
        "Field notes on data engineering, MLOps, Python and cloud infrastructure.",
    },
    services: {
      title: "Services — Farid Sayago, Data Engineer",
      description:
        "Custom data applications and process automation: dashboards, data APIs, ETL/ELT, automated reporting and AI agents.",
    },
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
    work: "Work",
    experience: "Experience",
    stack: "Stack",
    certifications: "Certifications",
    services: "Services",
    blog: "Blog",
    contact: "Contact",
  },
  hero: {
    eyebrow: "Data Engineer · Bogotá, Colombia",
    tagline: "Data Engineer · BI Engineer · Snowflake · Databricks · Azure · AWS",
    profile: [
      "I'm a data engineer with 2+ years building ETL/ELT pipelines, data models and BI. At Arbex I'm helping move on-premise SQL Server databases to Snowflake with a team in India, and we run our sprints in Azure DevOps.",
      "I use Azure Data Factory, Dataflows and Power Query to move data, and Python (Pandas, Polars, Dask) to process it. I've handled 24M+ records for several teams, mostly BI. I care about data quality and governance, and I work with AI agents day to day. I hold Microsoft DP-700 and AWS SAA-C03.",
    ],
    ctaWork: "See my work",
    ctaContact: "Get in touch",
    ctaCv: "Download CV",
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
      },
      {
        id: "crm-ingestion",
        title: "CRM ingestion for BI",
        org: "Arbex",
        problem:
          "Data from the internal CRMs wasn't available in modeled form for the CMI and BI teams.",
        pipeline: [
          "Power Apps / Power Automate",
          "Python",
          "Azure Data Factory",
          "Snowflake",
          "BI",
        ],
        stack: ["Power Apps", "Power Automate", "Python", "Azure Data Factory", "Snowflake"],
        result:
          "CRM data now loads automatically and reaches CMI and BI already modeled.",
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
      },
      {
        id: "foreign-trade",
        title: "Colombian foreign trade pipeline",
        org: "Universidad Santo Tomás",
        problem:
          "Researchers needed 100+ GB of Colombian foreign trade data in a form they could analyze.",
        pipeline: ["Extract", "Transform", "Load"],
        stack: ["Python", "Big data techniques"],
        result:
          "A working ETL pipeline over the whole dataset, which fed the research I co-authored on inflation and diet in Colombia.",
      },
    ],
  },
  experience: {
    kicker: "Experience",
    title: "Where I've worked",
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
        logo: "/images/logo1.svg",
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
      { id: "ingest", name: "Ingestion & integration", items: ["Azure Data Factory", "Power Automate", "Dataflows", "Power Query / M", "APIs"] },
      { id: "process", name: "Processing", items: ["Python", "Pandas", "Polars", "Dask", "SQL", "T-SQL"] },
      { id: "store", name: "Storage & modeling", items: ["Snowflake", "Databricks", "SQL Server", "Data Warehouse", "Lakehouse", "OLAP / OLTP modeling"] },
      { id: "quality", name: "Quality & governance", items: ["Data quality (DQ)", "Data governance"] },
      { id: "cloud", name: "Cloud & DevOps", items: ["AWS", "Azure", "Azure DevOps", "Docker", "k3s", "Terraform", "GitHub Actions", "CI/CD", "Git"] },
      { id: "bi", name: "BI", items: ["Power BI", "DAX", "Power Apps", "Excel"] },
      { id: "ai", name: "AI", items: ["Multi-agent workflows", "Claude Code"] },
    ],
  },
  certifications: {
    kicker: "Certifications",
    title: "Certified",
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
        detail: "Economics",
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
    title: "Applications and automation, built to be maintained",
    intro:
      "Two lines of work for teams that need data to do something: custom applications, and automation of the manual processes around them.",
    labels: {
      deliverables: "What you get",
      stack: "Stack",
      engagement: "Engagement",
      cta: "Discuss this",
      planned: "Planned",
    },
    page: {
      kicker: "Services",
      title: "Services",
    },
  },
  contact: {
    kicker: "Contact",
    title: "Let's talk",
    intro:
      "I'm open to data engineering roles and collaborations. Write to me and I'll reply as soon as I can.",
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
      "services-apps": "Services: applications",
      "services-automation": "Services: process automation",
    },
  },
  footer: {
    tagline: "Data Engineer · Bogotá, Colombia",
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
