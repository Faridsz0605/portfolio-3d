// Estado "planned": oferta diseñada pero aún no en venta. Se activa con VITE_FEATURE_SERVICES.
const services = {
  lines: [
    {
      id: "applications",
      title: "Aplicaciones",
      summary: "Software que pone tus datos frente a quienes toman las decisiones.",
      services: [
        {
          id: "internal-apps",
          title: "Apps internas y dashboards",
          summary: "Herramientas y dashboards enfocados que reemplazan hojas de cálculo y pedidos ad hoc.",
          deliverables: ["App o dashboard funcionando", "Modelo de datos y lógica de actualización", "Documentación de entrega"],
          stack: ["Python", "PostgreSQL", "Power BI", "AWS"],
          engagement: "project",
          status: "planned",
          topic: "services-apps",
        },
        {
          id: "data-apis",
          title: "APIs de datos",
          summary: "APIs documentadas que exponen datos limpios y versionados a otros sistemas.",
          deliverables: ["API REST versionada", "Esquema y documentación", "Despliegue en AWS"],
          stack: ["Python", "Flask", "Django", "AWS"],
          engagement: "project",
          status: "planned",
          topic: "services-apps",
        },
      ],
    },
    {
      id: "automation",
      title: "Automatización de procesos",
      summary: "Elimina los pasos manuales entre una fuente de datos y una decisión.",
      services: [
        {
          id: "etl-elt",
          title: "Pipelines ETL / ELT",
          summary: "Pipelines programados y probados, de tus fuentes a un warehouse.",
          deliverables: ["Pipelines con pruebas", "Monitoreo y alertas", "Runbook"],
          stack: ["Python", "Dask", "PostgreSQL", "Docker"],
          engagement: "project",
          status: "planned",
          topic: "services-automation",
        },
        {
          id: "auto-reports",
          title: "Reportes automáticos",
          summary: "Reportes que se generan y se envían solos según un calendario.",
          deliverables: ["Plantillas de reportes", "Entrega programada", "Controles de calidad de datos"],
          stack: ["Python", "Power BI", "GitHub Actions"],
          engagement: "retainer",
          status: "planned",
          topic: "services-automation",
        },
        {
          id: "integrations",
          title: "Integraciones entre sistemas",
          summary: "Conecta las herramientas que tu equipo ya usa para que los datos dejen de digitarse de nuevo.",
          deliverables: ["Servicio de integración", "Manejo de errores y reintentos", "Documentación"],
          stack: ["Python", "APIs REST", "AWS"],
          engagement: "project",
          status: "planned",
          topic: "services-automation",
        },
        {
          id: "ai-agents",
          title: "Agentes de IA",
          summary: "Agentes que resuelven una tarea definida, con límites claros y una persona en el circuito.",
          deliverables: ["Agente con conjunto de evaluación", "Límites y registro de actividad", "Guía de uso"],
          stack: ["Python", "Anthropic", "Model Context Protocol"],
          engagement: "audit",
          status: "planned",
          topic: "services-automation",
        },
      ],
    },
  ],
  engagements: {
    project: "Proyecto de alcance cerrado",
    retainer: "Iguala mensual",
    audit: "Auditoría y recomendaciones",
  },
};

export default services;
