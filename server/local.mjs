import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const mime = {
  ".mobileconfig": "application/x-apple-aspen-config",
  ".webmanifest": "application/manifest+json",
  ".html": "text/html;charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
export const servers = [];
const preview =
  process.argv.includes("--preview-v2") && process.env.WILL_TEST !== "1";
const publicPort = process.env.WILL_TEST === "1" ? 4272 : preview ? 4176 : 4172;
for (const port of [publicPort, publicPort + 1]) {
  const pub = port === publicPort;
  servers.push(
    createServer(async (req, res) => {
      const deny = (n) => {
        res.writeHead(n);
        res.end();
      };
      if (
        !pub &&
        req.headers.host === "127.0.0.1:" + port &&
        req.url === "/api/demo" &&
        ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(req.method)
      ) {
        if (
          req.headers.origin &&
          req.headers.origin !== "http://127.0.0.1:" + port
        )
          return deny(403);
        let content = "";
        for await (const part of req) {
          content += part.toString();
          if (content.length > 8192) return deny(413);
        }
        res.writeHead(200, {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        });
        return res.end(
          JSON.stringify({
            method: req.method,
            example: req.headers["x-example"],
            body: content,
          }),
        );
      }
      if (
        req.headers.host !== "127.0.0.1:" + port ||
        !["HEAD", "GET"].includes(req.method)
      )
        return deny(403);
      const path = req.url.split("?")[0];
      if (preview && pub && path === "/app") {
        res.writeHead(302, {
          Location: "http://127.0.0.1:4177/app",
          "Cache-Control": "no-store",
        });
        return res.end();
      }
      const file =
        !pub && ["/sw.js", "/manifest.webmanifest", "/icon.svg"].includes(path)
          ? path
          : /^\/assets\/[\w.-]+$/.test(path)
            ? path
            : pub
              ? /^\/[a-z-]*$/.test(path)
                ? path === "/"
                  ? "/index.html"
                  : path + ".html"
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
            "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; manifest-src 'self'; worker-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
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
