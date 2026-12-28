// Services offered. Both languages share ids, stack, engagement, topic and cases (tests enforce it).
// Only list technologies that appear in the CV stack (`site.*.js` → stack).
const services = {
  lines: [
    {
      id: "ai",
      title: "AI Engineering",
      summary: "AI that does a defined job, inside clear limits, and can be measured.",
      services: [
        {
          id: "ai-agents",
          title: "AI agents",
          problem: "A repetitive task needs some judgment, and an assistant with no limits is too risky to put in front of it.",
          deliverables: ["An agent with a defined task and limits", "An evaluation set to measure it", "Guardrails and logging", "A usage guide"],
          stack: ["Python", "Multi-agent workflows", "Prompt engineering"],
          engagement: "audit",
          topic: "services-ai",
          cases: [],
        },
        {
          id: "llm-automation",
          title: "LLM automation",
          problem: "People spend hours reading, sorting and rewriting text before anything else can happen.",
          deliverables: ["A workflow with a human review step", "A fallback for when the model fails", "Documentation"],
          stack: ["Python", "Power Automate", "Prompt engineering"],
          engagement: "project",
          topic: "services-ai",
          cases: [],
        },
      ],
    },
    {
      id: "data",
      title: "Data Engineering",
      summary: "Reliable data from its sources to the people who decide.",
      services: [
        {
          id: "etl-elt",
          title: "ETL / ELT pipelines",
          problem: "Data lives in several systems and somebody moves it by hand, or a migration has to happen.",
          deliverables: ["Pipelines with tests", "Monitoring and alerts", "Runbook"],
          stack: ["Python", "SQL", "Azure Data Factory", "Snowflake"],
          engagement: "project",
          topic: "services-data",
          cases: ["sqlserver-snowflake", "crm-ingestion", "foreign-trade"],
        },
        {
          id: "integrations",
          title: "System integrations",
          problem: "The same data is typed again in another tool.",
          deliverables: ["An integration service", "Error handling and retries", "Documentation"],
          stack: ["Power Apps", "Power Automate", "Python", "APIs"],
          engagement: "project",
          topic: "services-data",
          cases: ["crm-ingestion"],
        },
        {
          id: "data-apis",
          title: "Data APIs",
          problem: "Other systems need your data and get it through exports and email.",
          deliverables: ["A versioned API", "Schema and docs", "Deployment on AWS"],
          stack: ["Python", "SQL", "AWS"],
          engagement: "project",
          topic: "services-data",
          cases: [],
        },
        {
          id: "auto-reports",
          title: "Reporting",
          problem: "Reports are put together by hand every week or month.",
          deliverables: ["Data model and dashboards", "Scheduled refresh and delivery", "Data quality checks"],
          stack: ["Power BI", "DAX", "Power Query / M", "Python"],
          engagement: "retainer",
          topic: "services-data",
          cases: ["hr-olap"],
        },
      ],
    },
  ],
  engagements: {
    project: "Fixed-scope project",
    retainer: "Monthly retainer",
    audit: "Assessment first, then build",
  },
};

export default services;
