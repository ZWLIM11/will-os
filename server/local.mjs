import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const mime = {
  ".html": "text/html;charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
export const servers = [];
for (const port of [4172, 4173]) {
  const pub = port === 4172;
  servers.push(
    createServer(async (req, res) => {
      const deny = (n) => {
        res.writeHead(n);
        res.end();
      };
      if (
        req.headers.host !== "127.0.0.1:" + port ||
        !["HEAD", "GET"].includes(req.method)
      )
        return deny(403);
      const path = req.url.split("?")[0];
      const file = /^\/assets\/[\w.-]+$/.test(path)
        ? path
        : pub
          ? /^\/(me-myself|portfolio|playground|gallery)?$/.test(path)
            ? "/public.html"
            : null
          : /^(\/|\/app(\/[a-z-]+)*\/?)$/.test(path)
            ? "/index.html"
            : null;
      if (!file || !mime[extname(file)]) return deny(404);
      try {
        const data = await readFile(
          "dist/" + (pub ? "public" : "production") + file,
        );
        res.writeHead(200, {
          "Content-Type": mime[extname(file)],
          "Cache-Control": "no-store",
          "Referrer-Policy": "no-referrer",
          "X-Content-Type-Options": "nosniff",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
          "Content-Security-Policy":
            "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
        });
        res.end(data);
      } catch {
        deny(404);
      }
    }).listen(port, "127.0.0.1", () =>
      console.log("Synthetic demo http://127.0.0.1:" + port),
    ),
  );
}
