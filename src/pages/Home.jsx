import Seo from "../components/Seo";
import { features } from "../config/features";
import { useLocale } from "../i18n/useLocale";
import Approach from "../sections/Approach";
import BlogPreview from "../sections/BlogPreview";
import Certifications from "../sections/Certifications";
import Contact from "../sections/Contact";
import Education from "../sections/Education";
import Experience from "../sections/Experience";
import Hero from "../sections/Hero";
import Metrics from "../sections/Metrics";
import ServicesSection from "../sections/ServicesSection";
import Stack from "../sections/Stack";
import Work from "../sections/Work";

const Home = () => {
  const { t } = useLocale();

  return (
    <>
      <Seo title={t.seo.home.title} description={t.seo.home.description} path="/" />
      <Hero />
      <Metrics />
      <Work />
      <Experience />
      <Stack />
      <Certifications />
      <Education />
      <Approach />
      {features.services && <ServicesSection compact />}
      <BlogPreview />
      <Contact />
    </>
  );
};

export default Home;
