// Produce one ES module with no public static origin or runtime package imports.
import { build } from "vite";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
const dir = "dist/sanctuary";
const assets = {};
for (const name of [
  "index.html",
  ...readdirSync(dir + "/assets").map((s) => "assets/" + s),
]) {
  const type = {
    html: "text/html; charset=utf-8",
    js: "text/javascript",
    css: "text/css",
  }[name.split(".").pop()];
  if (!type) throw Error("Unsupported private asset");
  assets["/" + name] = [type, readFileSync(dir + "/" + name, "utf8")];
}
const output = await build({
  configFile: false,
  logLevel: "error",
  publicDir: false,
  plugins: [
    {
      name: "sanctuary-entry",
      resolveId(id) {
        if (id === "virtual:will-assets") return "\0virtual:will-assets";
      },
      load(id) {
        if (id === "\0virtual:will-assets")
          return "export default " + JSON.stringify(assets);
      },
    },
  ],
  build: {
    write: false,
    target: "es2022",
    minify: true,
    lib: {
      entry: "server/embedded-entry.mjs",
      formats: ["es"],
      fileName: "entry",
    },
  },
});
const chunks = output.flatMap((b) => b.output);
if (
  chunks.length !== 1 ||
  chunks[0].type !== "chunk" ||
  chunks[0].imports.length
)
  throw Error("Unexpected external Worker imports");
const code = chunks[0].code;
mkdirSync("dist/owner", { recursive: true });
writeFileSync("dist/owner/worker.mjs", code);
console.log(
  "Private Worker · embedded files",
  Object.keys(assets).length,
  "· gzip bytes",
  gzipSync(code).length,
);
