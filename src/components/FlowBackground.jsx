import { useEffect, useRef } from "react";

import { BLEED, SCALE, paint } from "../lib/flow";

const TOKENS = ["--raw", "--refined", "--ready"];
const FRAME = 32.5; // ms: at most 30 frames per second

/** The blurred pipelines behind every page. Without JavaScript the page stays flat. */
const FlowBackground = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let colors, light, pageHeight;
    let frame = 0;
    let last = 0;

    const draw = () =>
      paint(ctx, {
        width: canvas.width,
        height: canvas.height,
        pageHeight,
        screenHeight: window.innerHeight,
        scroll: window.scrollY,
        time: still ? 0 : last,
        colors,
        light,
      });

    const readTheme = () => {
      const style = getComputedStyle(root);
      colors = TOKENS.map((token) => {
        const n = parseInt(style.getPropertyValue(token).trim().slice(1), 16);
        return [n >> 16, (n >> 8) & 255, n & 255];
      });
      light = root.dataset.theme === "light";
    };
    const retheme = () => {
      readTheme();
      draw();
    };

    // Resizing a canvas clears it, so every new size is drawn at once.
    const resize = () => {
      const width = Math.ceil((window.innerWidth + 2 * BLEED) / SCALE);
      const height = Math.ceil((window.innerHeight + 2 * BLEED) / SCALE);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      pageHeight = root.scrollHeight;
      draw();
    };

    const loop = (time) => {
      if (time - last > FRAME) {
        last = time;
        draw();
      }
      frame = requestAnimationFrame(loop);
    };
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !still) frame = requestAnimationFrame(loop);
    };

    readTheme();
    resize();
    onVisibility();

    const theme = new MutationObserver(retheme);
    theme.observe(root, { attributeFilter: ["data-theme"] });
    // The body grows with the chat, an opened role or another page.
    const size = window.ResizeObserver && new ResizeObserver(resize);
    size?.observe(document.body);
    window.addEventListener("resize", resize);
    if (still) window.addEventListener("scroll", draw, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      size?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", draw);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="flow-bg" />;
};

export default FlowBackground;
