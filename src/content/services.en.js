import { chatEnabled } from "../lib/chatConfig.js";

// Services offered. Both languages share ids, stack, engagement, topic and cases (tests enforce it).
// Only list technologies that appear in the CV stack (`site.*.js` → stack).
const services = {
  lines: [
    ...(chatEnabled
      ? [
          {
            id: "ai",
            title: "AI Engineering",
            summary: "Agents that answer from your own information, and say so when they don't know.",
            services: [
              {
                id: "ai-agents",
                title: "AI agents with limits and evaluation",
                problem: "People keep asking the same questions, and the answers are spread across pages and documents.",
                deliverables: ["An agent that answers from your content and links its sources", "Input and output guardrails", "An evaluation set to run before changes ship"],
                stack: ["Prompt engineering", "AWS"],
                engagement: "project",
                topic: "services-ai",
                cases: ["portfolio-agent"],
              },
            ],
          },
        ]
      : []),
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
          stack: ["Python", "Polars", "SQL", "PostgreSQL", "Azure Data Factory", "Snowflake"],
          engagement: "project",
          topic: "services-data",
          cases: ["sqlserver-snowflake", "crm-ingestion", "foreign-trade"],
        },
        {
          id: "integrations",
          title: "System integrations",
          problem: "The same data is typed again in another tool.",
          deliverables: ["An integration service", "Error handling and retries", "Documentation"],
          stack: ["Power Apps", "Power Automate", "Python", "REST APIs"],
          engagement: "project",
          topic: "services-data",
          cases: ["crm-ingestion"],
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
  },
};

export default services;
