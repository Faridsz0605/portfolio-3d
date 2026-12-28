import { localePath } from "../i18n/paths.js";

/** Where to send a visitor when the chat cannot answer. */
export const defaultSources = (t, locale) => [
  { title: t.nav.services, url: localePath("/services", locale) },
  { title: t.nav.about, url: localePath("/about", locale) },
  { title: t.nav.contact, url: localePath("/#contact", locale) },
];
