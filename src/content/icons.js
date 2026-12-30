// Which drawing goes with which content id. Locale-free: both languages share it,
// and a test requires one icon per pipeline step.
export const ICON_NAMES = ["db", "app", "api", "file", "flow", "wh", "cube", "bi", "gate", "find", "net", "say", "cloud"];

export const projectIcons = {
  "sqlserver-snowflake": ["db", "flow", "wh"],
  "crm-ingestion": ["app", "flow", "api", "wh", "bi"],
  "hr-olap": ["db", "flow", "cube", "bi"],
  "foreign-trade": ["file", "flow", "wh"],
  "portfolio-agent": ["say", "gate", "find", "net", "gate", "file"],
};

export const serviceIcons = {
  "ai-agents": "net",
  "etl-elt": "flow",
  integrations: "api",
  "auto-reports": "bi",
};

export const serviceStages = {
  "ai-agents": "ready",
  "etl-elt": "refined",
  integrations: "raw",
  "auto-reports": "ready",
};
