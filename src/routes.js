// Secondary pages load on demand. preloadRoute() resolves a URL's code before it
// is rendered or hydrated, so the static HTML is never swapped for a spinner.
import { createElement, use } from "react";

import { stripLocale } from "./i18n/paths.js";
import { preloadPostBody } from "./lib/postBody.js";

const lazyPage = (load) => {
  let Loaded;
  let promise;
  const preload = () =>
    (promise ??= load().then((module) => {
      Loaded = module.default;
    }));
  const Page = () => {
    if (!Loaded) use(preload()); // only on client-side navigation
    return createElement(Loaded);
  };
  Page.preload = preload;
  return Page;
};

export const About = lazyPage(() => import("./pages/About"));
export const Services = lazyPage(() => import("./pages/Services"));
export const BlogIndex = lazyPage(() => import("./pages/BlogIndex"));
export const BlogPost = lazyPage(() => import("./pages/BlogPost"));
export const CaseStudy = lazyPage(() => import("./pages/CaseStudy"));

const pageFor = (path) => {
  if (path === "/about") return About;
  if (path === "/services") return Services;
  if (path === "/blog") return BlogIndex;
  if (path.startsWith("/blog/")) return BlogPost;
  if (path.startsWith("/work/")) return CaseStudy;
  return null;
};

export const preloadRoute = (pathname) =>
  Promise.all([pageFor(stripLocale(pathname))?.preload(), preloadPostBody(pathname)]);
