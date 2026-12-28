// Build-time rendering, used by scripts/prerender.js.
import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router";

import App from "./App.jsx";
import { preloadRoute } from "./routes.js";

export { buildFiles } from "./seo/feeds.js";
export { getMeta, getRoutes, renderHead } from "./seo/meta.js";

export const render = async (path) => {
  await preloadRoute(path);
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </StrictMode>,
    {
      // Never split output into inline <script> swaps: the CSP forbids them.
      progressiveChunkSize: Infinity,
      onError(error) {
        throw error;
      },
    },
  );
  return new Response(prelude).text();
};
