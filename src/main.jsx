import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import "@fontsource-variable/montserrat/wght.css";
import "@fontsource-variable/bodoni-moda/opsz.css";
import "./index.css";
import App from "./App.jsx";
import { preloadRoute } from "./routes.js";

const root = document.getElementById("root");
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Hydrate only HTML that was rendered for this URL. 404.html (and any fallback
// rewrite) is served on other paths, and the dev server sends an empty root.
const { pathname } = window.location;
if (root.dataset.path === pathname) {
  preloadRoute(pathname)
    .catch(() => {}) // a failed chunk is retried while rendering
    .then(() => hydrateRoot(root, app));
} else {
  createRoot(root).render(app);
}
