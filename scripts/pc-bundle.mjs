import { build } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
import { isBuiltin } from "node:module";
const bundle = await build({
  configFile: false,
  publicDir: false,
  logLevel: "error",
  ssr: { noExternal: true },
  build: {
    ssr: "server/pc-entry.mjs",
    write: false,
    target: "node24",
    minify: false,
    rolldownOptions: { output: { format: "es" } },
  },
});
const items = (Array.isArray(bundle) ? bundle : [bundle]).flatMap(
  (b) => b.output,
);
if (
  items.length !== 1 ||
  items[0].type !== "chunk" ||
  items[0].imports.some((id) => !isBuiltin(id)) ||
  items[0].dynamicImports.length
)
  throw Error("Expected a portable desktop service with only Node built-ins.");
mkdirSync("dist/pc", { recursive: true });
writeFileSync("dist/pc/companion.mjs", items[0].code);
console.log(
  "WILL OS desktop service built. No configuration or account files included.",
);
