import { iphoneShortcut, withAppMetadata } from "./iphone.mjs";
import { themes, osPath } from "../design/v1.mjs";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { build } from "vite";
import { publicPages } from "../src/identity.ts";

// Reject changes that could package private files or send visitors to the demo.
const config = JSON.parse(
  readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8"),
);
if (
  config.name !== "will-os" ||
  config.assets?.directory !== "./dist/public" ||
  config.assets?.not_found_handling !== "404-page" ||
  config.main !== "./server/site.mjs" ||
  !config.assets.run_worker_first?.includes("/app/*") ||
  config.preview_urls !== false ||
  "build" in config
)
  throw Error("The default Cloudflare build must serve only dist/public");

// Node 24 reads the same public route registry as the browser. No SPA fallback.
await build({
  mode: "public",
  publicDir: false,
  logLevel: "error",
  build: {
    ssr: "src/public.tsx",
    outDir: "dist/renderer",
    rolldownOptions: { output: { entryFileNames: "render.mjs" } },
  },
});
const { render, illustration } = await import("../dist/renderer/render.mjs");
const root = new URL("../dist/public/", import.meta.url);
const shell = readFileSync(new URL("public.html", root), "utf8");
const expected = new Set(["public.html", "404.html", "_headers", "assets"]);
if (/<script/i.test(shell)) throw Error("The public site must be script-free");
for (const [route, title] of Object.entries(publicPages)) {
  if (!/^\/(?:[a-z-]+)?$/.test(route)) throw Error("Invalid public route");
  for (const theme of ["", ...themes]) {
    const file = (osPath(route, theme).slice(1) || "index") + ".html";
    if (expected.has(file)) throw Error("Duplicate public page");
    expected.add(file);
    const body = render(route, theme);
    if (/<script\b|\son[a-z]+=|javascript:/i.test(body))
      throw Error("Unexpected script in public document");
    const safe = title.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
    writeFileSync(
      new URL(file, root),
      shell
        .replace("<html ", '<html data-theme="' + (theme || "Obsidian") + '" ')
        .replace(
          "</head>",
          () =>
            `<meta name="description" content="${safe} · Will’s projects, games, photography and reading room."><meta property="og:title" content="WILL OS · ${safe}"><meta property="og:type" content="website"><meta property="og:image" content="${config.vars.SITE_ORIGIN}/assets/public-release.png"><link rel="canonical" href="${config.vars.SITE_ORIGIN}${route}"></head>`,
        )
        .replace('<div id="root"></div>', () => body)
        .replace(
          /<title>.*?<\/title>/,
          () => `<title>WILL OS · ${safe}</title>`,
        ),
    );
  }
}
writeFileSync(
  new URL("public.html", root),
  readFileSync(new URL("index.html", root)),
);
writeFileSync(
  new URL("404.html", root),
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page unavailable · WILL OS</title><main><h1>Page unavailable</h1><a href="/">Return to WILL OS</a></main></html>',
);
writeFileSync(
  new URL("_headers", root),
  `/*
  Content-Security-Policy: default-src 'none'; script-src 'none'; manifest-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/assets/WILL-OS.mobileconfig
  Content-Type: application/x-apple-aspen-config
  Cache-Control: no-store
  X-Robots-Tag: noindex
`,
);
for (const entry of readdirSync(root)) {
  if (!expected.has(entry)) throw Error("Unexpected file in public build");
}
for (const name of readdirSync(new URL("assets/", root))) {
  if (!name.endsWith(".css") || !shell.includes("/assets/" + name))
    throw Error("Unexpected public asset");
}

// Explicit, tracked public art only. Never enumerate workspace media.
writeFileSync(new URL("assets/lake.svg", root), illustration());
writeFileSync(
  new URL("assets/public-release.png", root),
  readFileSync("src/components/public-release.png"),
);

writeFileSync(
  new URL("install.html", root),
  withAppMetadata(readFileSync("design/iphone/install.html", "utf8")),
);
for (const file of [
  "install.css",
  "will-os.webmanifest",
  "will-180.png",
  "will-192.png",
  "will-512.png",
]) {
  writeFileSync(
    new URL("assets/" + file, root),
    readFileSync("design/iphone/" + file),
  );
}

writeFileSync(
  new URL("assets/WILL-OS.mobileconfig", root),
  iphoneShortcut(readFileSync("design/iphone/will-180.png")),
);
