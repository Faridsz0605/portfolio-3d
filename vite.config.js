import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import virtualPosts from "./scripts/vite-posts.js";

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  base: "/",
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
  },
}));
