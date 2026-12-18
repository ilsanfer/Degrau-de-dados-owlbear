import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        main: "index.html",
        background: "background.html",
      },
    },
  },
  server: { port: 5173, host: true },
});
