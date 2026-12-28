import { posts } from "virtual:posts";

import { filterByLang, findPost, findTranslation } from "./blog-core.js";

export const getAllPosts = () => posts;
export const getBlogPosts = (lang) => filterByLang(posts, lang);
export const getBlogPost = (slug, lang) => findPost(posts, slug, lang);
export const getTranslation = (post, lang) => findTranslation(posts, post, lang);
