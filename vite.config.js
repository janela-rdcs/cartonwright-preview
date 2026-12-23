import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  root: "app",
  base: "./",
  publicDir: resolve("public"),
  build: {
    outDir: resolve("dist"),
    emptyOutDir: true,
    assetsDir: "assets",
    rollupOptions: {
      input: {
        main: resolve("app/index.html"),
        guide: resolve("app/guide.html"),
        faq: resolve("app/faq.html"),
        terms: resolve("app/terms.html"),
        privacy: resolve("app/privacy.html"),
      },
    },
  },
  server: {
    port: 4173,
    strictPort: true,
  },
});
