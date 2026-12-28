import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";

import LocaleLayout from "./components/LocaleLayout";
import { features } from "./config/features";
import { getRoutePaths } from "./i18n/paths";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const BlogIndex = lazy(() => import("./pages/BlogIndex"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Services = lazy(() => import("./pages/Services"));

const ELEMENTS = {
  "": <Home />,
  blog: <BlogIndex />,
  "blog/:slug": <BlogPost />,
  services: <Services />,
};

const localeRoutes = (locale) => (
  <Route
    path={locale === "es" ? "es" : undefined}
    element={<LocaleLayout locale={locale} />}
  >
    {getRoutePaths(features).map((p) =>
      p === "" ? (
        <Route key="index" index element={ELEMENTS[p]} />
      ) : (
        <Route key={p} path={p} element={ELEMENTS[p]} />
      ),
    )}
    <Route path="*" element={<NotFound />} />
  </Route>
);

const App = () => (
  <Suspense fallback={null}>
    <Routes>
      {localeRoutes("en")}
      {localeRoutes("es")}
    </Routes>
  </Suspense>
);

export default App;
