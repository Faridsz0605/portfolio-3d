import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import virtualPosts from "./scripts/vite-posts.js";

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  base: "/",
  // "Present" on the experience timeline: the month of this build, so the
  // prerendered drawing and the browser's agree.
  define: { __BUILD_MONTH__: JSON.stringify(new Date().toISOString().slice(0, 7)) },
  plugins: [virtualPosts(), react(), tailwindcss()],
  build: {
    // Inlined data: fonts would be blocked by the CSP (font-src 'self').
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks: isSsrBuild
          ? undefined
          : { "react-vendor": ["react", "react-dom", "react-router"] },
      },
    },
  },
  test: {
    include: ["test/**/*.test.js"],
    // The chat, its case study and its service exist only when an API is configured.
    env: { VITE_CHAT_API_URL: "https://chat.test/api/chat" },
  },
}));
