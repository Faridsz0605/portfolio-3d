import AskButton from "../components/AskButton";
import { chatEnabled } from "../lib/chatConfig";
import BlogPreview from "../sections/BlogPreview";
import Contact from "../sections/Contact";
import Credentials from "../sections/Credentials";
import Experience from "../sections/Experience";
import Hero from "../sections/Hero";
import Metrics from "../sections/Metrics";
import ServicesSection from "../sections/ServicesSection";
import Stack from "../sections/Stack";
import Work from "../sections/Work";

// Ask first, then the proof behind the answers, then what is offered.
const Home = () => (
  <>
    <Hero />
    <Metrics />
    <Work />
    <ServicesSection compact />
    <Experience />
    <Stack />
    <Credentials />
    <BlogPreview />
    <Contact />
    {chatEnabled && <AskButton />}
  </>
);

export default Home;
