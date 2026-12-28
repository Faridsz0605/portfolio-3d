import { Route, Routes } from "react-router";

import LocaleLayout from "./components/LocaleLayout";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { About, BlogIndex, BlogPost, CaseStudy, Services } from "./routes";

const localeRoutes = (locale) => (
  <Route path={locale === "es" ? "es" : undefined} element={<LocaleLayout locale={locale} />}>
    <Route index element={<Home />} />
    <Route path="about" element={<About />} />
    <Route path="services" element={<Services />} />
    <Route path="blog" element={<BlogIndex />} />
    <Route path="blog/:slug" element={<BlogPost />} />
    <Route path="work/:id" element={<CaseStudy />} />
    <Route path="*" element={<NotFound />} />
  </Route>
);

const App = () => (
  <Routes>
    {localeRoutes("en")}
    {localeRoutes("es")}
  </Routes>
);

export default App;
