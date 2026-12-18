export default {
  base: "/static/dist/",
  build: {
    outDir: "backend/static/dist",
    rollupOptions: {
      input: "game/src/main.ts",
      output: {
        entryFileNames: "episode.js",
        assetFileNames: "[name][extname]",
      },
    },
  },
};
