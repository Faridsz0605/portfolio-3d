import { Link } from "react-router";

import { useLocale } from "../i18n/useLocale";
import Social from "./Social";

const Footer = () => {
  const { t, path } = useLocale();

  return (
    <footer className="rule">
      <div className="page flex flex-col gap-8 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <Link to={path("/")} className="font-display text-3xl uppercase">
            {t.name}
          </Link>
          <p className="mt-2 text-sm text-muted">{t.footer.tagline}</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <Social className="-ml-3 flex md:ml-0 lg:hidden" />
          <p className="text-sm text-muted" suppressHydrationWarning>
            © {new Date().getFullYear()} {t.name}. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
