import { localePath } from "../i18n/paths.js";

/** Link to the contact form with a topic preselected. */
export const contactHref = (locale, topic) =>
  `${localePath("/", locale)}?topic=${encodeURIComponent(topic)}#contact`;
