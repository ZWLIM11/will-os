import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { publicPages } from "../src/identity.ts";

// Reject changes that could package private files or send visitors to the demo.
const config = JSON.parse(
  readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
);
if (
  config.name !== "will-os" ||
  config.assets?.directory !== "./dist/public" ||
  config.assets?.not_found_handling !== "404-page" ||
  "main" in config ||
  "build" in config
)
  throw Error("The default Cloudflare build must serve only dist/public");

// Node 24 reads the same public route registry as the browser. No SPA fallback.
const root = new URL("../dist/public/", import.meta.url);
const shell = readFileSync(new URL("public.html", root), "utf8");
const expected = new Set(["public.html", "404.html", "_headers", "assets"]);
for (const [route, title] of Object.entries(publicPages)) {
  if (!/^\/(?:[a-z-]+)?$/.test(route)) throw Error("Invalid public route");
  const file = (route.slice(1) || "index") + ".html";
  if (expected.has(file)) throw Error("Duplicate public page");
  expected.add(file);
  const safe = title.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  writeFileSync(
    new URL(file, root),
    shell.replace(
      /<title>.*?<\/title>/,
      () => `<title>WILL OS · ${safe}</title>`,
    ),
  );
}
writeFileSync(
  new URL("404.html", root),
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page unavailable · WILL OS</title><main><h1>Page unavailable</h1><a href="/">Return to WILL OS</a></main></html>',
);
writeFileSync(
  new URL("_headers", root),
  `/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`,
);
for (const entry of readdirSync(root)) {
  if (!expected.has(entry)) throw Error("Unexpected file in public build");
}
for (const name of readdirSync(new URL("assets/", root))) {
  if (!shell.includes("/assets/" + name))
    throw Error("Unexpected public asset");
}
