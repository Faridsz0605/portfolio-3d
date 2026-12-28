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
            summary: "Agentes que responden con tu propia información y lo dicen cuando no saben.",
            services: [
              {
                id: "ai-agents",
                title: "Agentes de IA con límites y evaluación",
                problem: "La gente pregunta lo mismo una y otra vez, y las respuestas están repartidas en páginas y documentos.",
                deliverables: ["Un agente que responde con tu contenido y enlaza sus fuentes", "Controles de entrada y de salida", "Un conjunto de evaluación para correr antes de publicar cambios"],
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
      summary: "Datos confiables desde sus fuentes hasta quienes toman las decisiones.",
      services: [
        {
          id: "etl-elt",
          title: "Pipelines ETL / ELT",
          problem: "Los datos viven en varios sistemas y alguien los mueve a mano, o hay que hacer una migración.",
          deliverables: ["Pipelines con pruebas", "Monitoreo y alertas", "Runbook"],
          stack: ["Python", "Polars", "SQL", "PostgreSQL", "Azure Data Factory", "Snowflake"],
          engagement: "project",
          topic: "services-data",
          cases: ["sqlserver-snowflake", "crm-ingestion", "foreign-trade"],
        },
        {
          id: "integrations",
          title: "Integraciones entre sistemas",
          problem: "Los mismos datos se vuelven a digitar en otra herramienta.",
          deliverables: ["Un servicio de integración", "Manejo de errores y reintentos", "Documentación"],
          stack: ["Power Apps", "Power Automate", "Python", "REST APIs"],
          engagement: "project",
          topic: "services-data",
          cases: ["crm-ingestion"],
        },
        {
          id: "auto-reports",
          title: "Reportería",
          problem: "Los reportes se arman a mano cada semana o cada mes.",
          deliverables: ["Modelo de datos y dashboards", "Actualización y entrega programadas", "Controles de calidad de datos"],
          stack: ["Power BI", "DAX", "Power Query / M", "Python"],
          engagement: "retainer",
          topic: "services-data",
          cases: ["hr-olap"],
        },
      ],
    },
  ],
  engagements: {
    project: "Proyecto de alcance cerrado",
    retainer: "Iguala mensual",
  },
};

export default services;
