import { defineConfig } from "vite";
export default defineConfig(({ mode }) => ({
  publicDir: false,
  build: {
    outDir: "dist/" + mode,
    rolldownOptions: {
      input: mode === "public" ? "public.html" : "index.html",
    },
  },
}));
