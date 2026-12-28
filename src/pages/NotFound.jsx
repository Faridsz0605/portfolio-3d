import { Link } from "react-router";

import Seo from "../components/Seo";
import { useLocale } from "../i18n/useLocale";

const NotFound = () => {
  const { t, path } = useLocale();

  return (
    <section className="pt-36 pb-24">
      <Seo title={t.seo.notFound.title} path="/" />
      <meta name="robots" content="noindex" />
      <div className="page min-h-[45vh]">
        <p className="kicker">404</p>
        <h1 className="h-display text-5xl md:text-7xl">{t.notFound.title}</h1>
        <p className="lede mt-6">{t.notFound.text}</p>
        <Link to={path("/")} className="btn-primary mt-8">{t.notFound.home}</Link>
      </div>
    </section>
  );
};

export default NotFound;
