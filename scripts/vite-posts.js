// Vite plugin: serves the blog as virtual modules so only published posts are
// bundled, the lists ship without bodies and each body is its own chunk.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { buildPosts } from "../src/lib/blog-core.js";

const DIR = fileURLToPath(new URL("../src/content/blog/", import.meta.url));
const INDEX = "virtual:posts";
const BODY = "virtual:post-body/";

export default function virtualPosts() {
  const read = (ctx) => {
    ctx.addWatchFile(DIR);
    const files = Object.fromEntries(
      readdirSync(DIR)
        .filter((f) => f.endsWith(".md"))
        .map((f) => {
          ctx.addWatchFile(DIR + f);
          return [f, readFileSync(DIR + f, "utf8")];
        }),
    );
    return buildPosts(files);
  };

  return {
    name: "virtual-posts",
    resolveId: (id) => (id === INDEX || id.startsWith(BODY) ? `\0${id}` : null),
    load(id) {
      if (id === `\0${INDEX}`) {
        const posts = read(this);
        const loaders = posts.map((p) => {
          const key = `${p.lang}/${p.slug}`;
          return `${JSON.stringify(key)}: () => import(${JSON.stringify(BODY + key)})`;
        });
        const meta = posts.map((p) => ({ ...p, content: undefined }));
        return `export const posts = ${JSON.stringify(meta)};\nexport const loaders = {${loaders.join(",")}};`;
      }
      if (id.startsWith(`\0${BODY}`)) {
        const key = id.slice(BODY.length + 1);
        const post = read(this).find((p) => `${p.lang}/${p.slug}` === key);
        return `export default ${JSON.stringify(post?.content ?? "")};`;
      }
      return null;
    },
  };
}
