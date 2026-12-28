// Feature flags. Vite inlines VITE_* at build time.
export const features = {
  services: import.meta.env.VITE_FEATURE_SERVICES === "true",
};
