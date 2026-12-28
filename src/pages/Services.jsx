import Seo from "../components/Seo";
import { useLocale } from "../i18n/useLocale";
import ServicesSection from "../sections/ServicesSection";

const Services = () => {
  const { t } = useLocale();

  return (
    <div className="pt-16">
      <Seo title={t.seo.services.title} description={t.seo.services.description} path="/services" />
      <ServicesSection />
    </div>
  );
};

export default Services;
