// Status "planned": offering is designed but not on sale. Enabled by VITE_FEATURE_SERVICES.
const services = {
  lines: [
    {
      id: "applications",
      title: "Applications",
      summary: "Software that puts your data in front of the people who decide.",
      services: [
        {
          id: "internal-apps",
          title: "Internal apps and dashboards",
          summary: "Focused tools and dashboards that replace spreadsheets and ad-hoc requests.",
          deliverables: ["Working app or dashboard", "Data model and refresh logic", "Handover docs"],
          stack: ["Python", "PostgreSQL", "Power BI", "AWS"],
          engagement: "project",
          status: "planned",
          topic: "services-apps",
        },
        {
          id: "data-apis",
          title: "Data APIs",
          summary: "Documented APIs that expose clean, versioned data to other systems.",
          deliverables: ["Versioned REST API", "Schema and docs", "Deployment on AWS"],
          stack: ["Python", "Flask", "Django", "AWS"],
          engagement: "project",
          status: "planned",
          topic: "services-apps",
        },
      ],
    },
    {
      id: "automation",
      title: "Process automation",
      summary: "Remove the manual steps between a data source and a decision.",
      services: [
        {
          id: "etl-elt",
          title: "ETL / ELT pipelines",
          summary: "Scheduled, tested pipelines from your sources to a warehouse.",
          deliverables: ["Pipelines with tests", "Monitoring and alerts", "Runbook"],
          stack: ["Python", "Dask", "PostgreSQL", "Docker"],
          engagement: "project",
          status: "planned",
          topic: "services-automation",
        },
        {
          id: "auto-reports",
          title: "Automated reporting",
          summary: "Reports that build and send themselves on a schedule.",
          deliverables: ["Report templates", "Scheduled delivery", "Data quality checks"],
          stack: ["Python", "Power BI", "GitHub Actions"],
          engagement: "retainer",
          status: "planned",
          topic: "services-automation",
        },
        {
          id: "integrations",
          title: "System integrations",
          summary: "Connect the tools your team already uses so data stops being retyped.",
          deliverables: ["Integration service", "Error handling and retries", "Docs"],
          stack: ["Python", "REST APIs", "AWS"],
          engagement: "project",
          status: "planned",
          topic: "services-automation",
        },
        {
          id: "ai-agents",
          title: "AI agents",
          summary: "Agents that handle a defined task with guardrails and a human in the loop.",
          deliverables: ["Agent with evaluation set", "Guardrails and logging", "Usage guide"],
          stack: ["Python", "Anthropic", "Model Context Protocol"],
          engagement: "audit",
          status: "planned",
          topic: "services-automation",
        },
      ],
    },
  ],
  engagements: {
    project: "Fixed-scope project",
    retainer: "Monthly retainer",
    audit: "Audit and recommendations",
  },
};

export default services;
