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

const Home = () => (
  <>
    <Hero />
    <ServicesSection compact />
    <Metrics />
    <Work />
    <Experience />
    <Stack />
    <Certifications />
    <Education />
    <Approach />
    <BlogPreview />
    <Contact />
  </>
);

export default Home;
