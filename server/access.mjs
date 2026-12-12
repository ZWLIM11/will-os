import { createRemoteJWKSet, jwtVerify } from "jose";
// Hosted private origin only. No unauthenticated mode or API fallback.
export function protect(config, assets, keys) {
  const { host, issuer, audience, owner } = config;
  if (
    !host ||
    !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer) ||
    !audience ||
    !owner
  )
    throw Error("Missing Access configuration");
  const jwks =
    keys ?? createRemoteJWKSet(new URL(issuer + "/cdn-cgi/access/certs"));
  return async (request) => {
    const url = new URL(request.url);
    const forbidden = () => new Response("Forbidden", { status: 403 });
    if (
      url.protocol !== "https:" ||
      url.host !== host ||
      !["GET", "HEAD"].includes(request.method)
    )
      return forbidden();
    try {
      const { payload } = await jwtVerify(
        request.headers.get("Cf-Access-Jwt-Assertion") || "",
        jwks,
        {
          issuer,
          audience,
          algorithms: ["RS256"],
          requiredClaims: ["exp", "sub", "email"],
        },
      );
      if (payload.email !== owner) return forbidden();
    } catch {
      return forbidden();
    }
    if (!/^\/(app(?:\/|$)|assets\/|$)/.test(url.pathname))
      return new Response(null, { status: 404 });
    return assets.fetch(request);
  };
}
