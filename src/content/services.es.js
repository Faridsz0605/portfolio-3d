// Services offered. Both languages share ids, stack, engagement, topic and cases (tests enforce it).
// Only list technologies that appear in the CV stack (`site.*.js` → stack).
const services = {
  lines: [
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
