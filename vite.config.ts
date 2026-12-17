import { defineConfig } from "vite";
export default defineConfig({
  base: "/static/dist/",
  build: {
    emptyOutDir: true,
    outDir: "backend/static/dist",
    rollupOptions: {
      input: "game/src/main.ts",
      output: {
        entryFileNames: "episode.js",
        assetFileNames: "[name][extname]",
      },
    },
    cssCodeSplit: false,
  },
});
