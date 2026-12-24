// Shared private response policy. Call only after authentication.
const headers = {
  "Cache-Control": "private, no-store",
  "Content-Security-Policy":
    "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self'; manifest-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Resource-Policy": "same-origin",
};
export function secure(response) {
  const result = new Response(response.body, response);
  for (const [k, v] of Object.entries(headers)) result.headers.set(k, v);
  return result;
}
export function blocked(status = 403) {
  return secure(
    new Response(
      status === 503
        ? "Owner access is not configured."
        : "Access unavailable.",
      { status },
    ),
  );
}
export async function servePrivate(request, assets, expires, provider) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (!["GET", "HEAD"].includes(request.method)) return blocked();
  if (path === "/api/session") {
    return secure(
      new Response(
        request.method === "HEAD"
          ? null
          : JSON.stringify({
              provider,
              ...(typeof expires === "number"
                ? { expires, now: Date.now() }
                : expires),
            }),
        { headers: { "Content-Type": "application/json" } },
      ),
    );
  }
  if (path === "/" || /^\/app(?:\/[a-z-]+)*\/?$/.test(path))
    url.pathname = "/index.html";
  else if (!/^\/assets\/[A-Za-z0-9_.-]+\.(js|css|woff2|svg)$/.test(path))
    return blocked(404);
  url.search = "";
  // No cookies, tokens or query parameters are forwarded to the asset reader.
  const response = secure(
    await assets.fetch(new Request(url, { method: request.method })),
  );
  // The private SPA can navigate to Codex from any authenticated entry point.
  if (provider === "owner" && url.pathname === "/index.html") {
    response.headers.set(
      "Content-Security-Policy",
      headers["Content-Security-Policy"].replace(
        "connect-src 'self'",
        "connect-src 'self' http://127.0.0.1:" +
          (url.hostname === "127.0.0.1" ? 4287 : 4179) +
          "/v1/codex",
      ),
    );
  }
  return response;
}
