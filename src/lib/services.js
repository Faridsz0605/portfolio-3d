export const flatServices = (services) => services.lines.flatMap((line) => line.services);

/** Services that list the case study `projectId`. */
export const servicesForCase = (services, projectId) =>
  flatServices(services).filter((s) => s.cases.includes(projectId));
