// A post body and the Markdown renderer load together, outside the initial bundle.
import { use } from "react";
import { loaders } from "virtual:posts";

import { getLocaleFromPath, stripLocale } from "../i18n/paths.js";

const ready = new Map();
const pending = new Map();

const load = (key) => {
  if (!pending.has(key)) {
    const promise = Promise.all([import("../components/Markdown.jsx"), loaders[key]()]).then(
      ([renderer, body]) => {
        const value = { Markdown: renderer.default, content: body.default };
        ready.set(key, value);
        return value;
      },
    );
    promise.catch(() => pending.delete(key));
    pending.set(key, promise);
  }
  return pending.get(key);
};

/** Suspends only when the body was not preloaded (client-side navigation). */
export const usePostBody = (key) => ready.get(key) ?? use(load(key));

/** Load the body of the post at `pathname`, if it is one. */
export const preloadPostBody = async (pathname) => {
  const key = `${getLocaleFromPath(pathname)}/${stripLocale(pathname).replace(/^\/blog\//, "")}`;
  if (loaders[key]) await load(key);
};
