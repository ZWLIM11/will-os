import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { withAppMetadata } from "./iphone.mjs";
const root = "dist/connected/";
const entries = {};
for (const name of [
  "index.html",
  ...readdirSync(root + "assets").map((s) => "assets/" + s),
]) {
  const mime = {
    html: "text/html;charset=utf-8",
    js: "text/javascript",
    css: "text/css",
  }[name.split(".").pop()];
  if (!mime) throw Error("Unknown protected file type");
  entries["/" + name] = [mime, readFileSync(root + name, "utf8")];
}
if (!entries["/index.html"][1].includes("/app/assets/"))
  throw Error("Missing private asset prefix");
entries["/index.html"][1] = withAppMetadata(entries["/index.html"][1]);
writeFileSync(
  root + "files.mjs",
  "export const files=" +
    JSON.stringify(entries) +
    ";\nexport const login=" +
    JSON.stringify(withAppMetadata(readFileSync("server/login.html", "utf8"))) +
    ";\n",
);
