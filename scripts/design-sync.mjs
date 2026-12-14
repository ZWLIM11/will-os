import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
const target = resolve(process.argv[2] || "../me_myself");
if (
  JSON.parse(readFileSync(resolve(target, "package.json"))).name !==
  "ziwei-portfolio"
)
  throw Error("Expected Me-Myself checkout");
for (const name of ["v1.css", "v1.mjs"]) {
  const src = readFileSync(new URL("../design/" + name, import.meta.url));
  const dest = resolve(target, "dist/will", name);
  if (process.argv[3] === "--write") writeFileSync(dest, src);
  if (!existsSync(dest) || !readFileSync(dest).equals(src))
    throw Error("Design drift: " + name);
}
console.log("WILL OS v1 design mirrors match");
