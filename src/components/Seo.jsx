import { useEffect } from "react";

import { useLocale } from "../i18n/useLocale";
import { localePath } from "../i18n/paths";

export const SITE_URL = "https://sayagos.tech";

/** Per-route head tags. React 19 hoists <title>/<meta>/<link> into <head>. */
const Seo = ({ title, description, path = "/", type = "website" }) => {
  const { locale, t } = useLocale();

  // Static tags in index.html exist for crawlers that skip JS; drop them once React owns the head.
  useEffect(() => {
    document
      .querySelectorAll("[data-static-seo]")
      .forEach((el) => el.remove());
  }, []);

  const url = (l) => `${SITE_URL}${localePath(path, l)}`.replace(/(.)\/$/, "$1");
  const image = `${SITE_URL}/images/og-preview.png`;
  const other = locale === "en" ? "es" : "en";

  return (
    <>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <link rel="canonical" href={url(locale)} />
      <link rel="alternate" hrefLang="en" href={url("en")} />
      <link rel="alternate" hrefLang="es" href={url("es")} />
      <link rel="alternate" hrefLang="x-default" href={url("en")} />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url(locale)} />
      <meta property="og:image" content={image} />
      <meta property="og:site_name" content={t.siteName} />
      <meta property="og:locale" content={t.ogLocale} />
      <meta
        property="og:locale:alternate"
        content={other === "es" ? "es_CO" : "en_US"}
      />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={image} />
    </>
  );
};

export default Seo;
