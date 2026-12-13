import { defineConfig } from "vite";
export default defineConfig(({ mode, isSsrBuild }) => ({
  publicDir: false,
  plugins:
    mode === "sanctuary"
      ? [
          {
            name: "no-private-offline-cache",
            transformIndexHtml(html) {
              return html.replace(/<link rel="manifest"[^>]*>/g, "");
            },
          },
        ]
      : mode === "public"
        ? [
            {
              name: "public-module-boundary",
              apply: "build",
              generateBundle(_, bundle) {
                for (const output of Object.values(bundle)) {
                  if (output.type !== "chunk") continue;
                  for (const id of output.moduleIds) {
                    const path = id.replaceAll("\\", "/");
                    if (
                      /\/src\/(app|database|modules)\//.test(path) ||
                      /\/src\/(index|Workspace)\.tsx$/.test(path)
                    ) {
                      this.error(
                        "Private workspace module in the public build: " + path,
                      );
                    }
                  }
                }
              },
            },
          ]
        : [],
  build: {
    outDir: "dist/" + mode,
    rolldownOptions: {
      input: isSsrBuild
        ? "src/public.tsx"
        : mode === "public"
          ? "public.html"
          : "index.html",
    },
  },
}));
