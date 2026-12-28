import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

/** Scroll to the hash target, or to the top on route changes. */
const ScrollManager = () => {
  const { pathname, hash } = useLocation();

  const firstPage = useRef(true);

  useEffect(() => {
    // The page is readable before JS loads: do not yank a reader back to the top.
    const isFirst = firstPage.current;
    firstPage.current = false;
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    if (!isFirst) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

export default ScrollManager;
