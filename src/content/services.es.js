// Services offered. Both languages share ids, stack, engagement, topic and cases (tests enforce it).
// Only list technologies that appear in the CV stack (`site.*.js` → stack).
const services = {
  lines: [
    {
      id: "ai",
      title: "AI Engineering",
      summary: "IA que hace un trabajo definido, con límites claros y que se puede medir.",
      services: [
        {
          id: "ai-agents",
          title: "Agentes de IA",
          problem: "Una tarea repetitiva necesita algo de criterio, y un asistente sin límites es demasiado riesgoso para ponerlo ahí.",
          deliverables: ["Un agente con tarea y límites definidos", "Un conjunto de evaluación para medirlo", "Límites y registro de actividad", "Guía de uso"],
          stack: ["Python", "Workflows multi-agente", "Prompt engineering"],
          engagement: "audit",
          topic: "services-ai",
          cases: [],
        },
        {
          id: "llm-automation",
          title: "Automatización con LLM",
          problem: "El equipo pasa horas leyendo, clasificando y reescribiendo texto antes de poder avanzar.",
          deliverables: ["Un flujo con un paso de revisión humana", "Una salida alternativa para cuando el modelo falla", "Documentación"],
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
      summary: "Datos confiables desde sus fuentes hasta quienes toman las decisiones.",
      services: [
        {
          id: "etl-elt",
          title: "Pipelines ETL / ELT",
          problem: "Los datos viven en varios sistemas y alguien los mueve a mano, o hay que hacer una migración.",
          deliverables: ["Pipelines con pruebas", "Monitoreo y alertas", "Runbook"],
          stack: ["Python", "SQL", "Azure Data Factory", "Snowflake"],
          engagement: "project",
          topic: "services-data",
          cases: ["sqlserver-snowflake", "crm-ingestion", "foreign-trade"],
        },
        {
          id: "integrations",
          title: "Integraciones entre sistemas",
          problem: "Los mismos datos se vuelven a digitar en otra herramienta.",
          deliverables: ["Un servicio de integración", "Manejo de errores y reintentos", "Documentación"],
          stack: ["Power Apps", "Power Automate", "Python", "APIs"],
          engagement: "project",
          topic: "services-data",
          cases: ["crm-ingestion"],
        },
        {
          id: "data-apis",
          title: "APIs de datos",
          problem: "Otros sistemas necesitan tus datos y los reciben por exportaciones y correo.",
          deliverables: ["Una API versionada", "Esquema y documentación", "Despliegue en AWS"],
          stack: ["Python", "SQL", "AWS"],
          engagement: "project",
          topic: "services-data",
          cases: [],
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
    audit: "Primero diagnóstico, luego construcción",
  },
};

export default services;
