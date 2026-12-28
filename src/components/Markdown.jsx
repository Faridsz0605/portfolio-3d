import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// One <h1> per page: headings written as "#" in a post render one level down.
const components = { h1: "h2" };

const Markdown = ({ children }) => (
  <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
    {children}
  </ReactMarkdown>
);

export default Markdown;
