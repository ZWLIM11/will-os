import { protect } from "./access.mjs";
// Private staging entrypoint. Only approved origins may be configured.
// Use run_worker_first for every path. Never expose the ASSETS binding separately.
export default {
  async fetch(request, env) {
    try {
      const gate = protect(
        {
          host: env.PRIVATE_HOST,
          issuer: env.ACCESS_ISSUER,
          audience: env.ACCESS_AUD,
          owner: env.OWNER_EMAIL,
        },
        env.ASSETS,
      );
      const response = await gate(request);
      const secured = new Response(response.body, response);
      secured.headers.set("Cache-Control", "private, no-store");
      secured.headers.set(
        "Content-Security-Policy",
        "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      );
      secured.headers.set("X-Content-Type-Options", "nosniff");
      secured.headers.set("Referrer-Policy", "no-referrer");
      return secured;
    } catch {
      return new Response("Private origin unavailable", {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      });
    }
  },
};
