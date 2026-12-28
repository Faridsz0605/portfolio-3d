import {
  buildPosts,
  filterByLang,
  findPost,
  findTranslation,
} from "./blog-core.js";

const files = import.meta.glob("../content/blog/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const posts = buildPosts(files);

export const getAllPosts = () => posts;
export const getBlogPosts = (lang) => filterByLang(posts, lang);
export const getBlogPost = (slug, lang) => findPost(posts, slug, lang);
export const getTranslation = (post, lang) => findTranslation(posts, post, lang);
