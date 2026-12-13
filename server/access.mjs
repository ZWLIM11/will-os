import { createRemoteJWKSet, jwtVerify } from "jose";
import { blocked, servePrivate } from "./private.mjs";
export function protect({ host, issuer, audience, owner }, assets, keys) {
  if (
    !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host || "") ||
    !/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer || "") ||
    typeof audience !== "string" ||
    !audience.trim() ||
    !/^\S+@[^@\s]+$/.test(owner || "") ||
    !assets?.fetch
  )
    throw Error("Missing Access configuration");
  const jwks =
    keys ??
    createRemoteJWKSet(new URL(issuer + "/cdn-cgi/access/certs"), {
      timeoutDuration: 5000,
    });
  return async (request) => {
    const url = new URL(request.url);
    const token = request.headers.get("Cf-Access-Jwt-Assertion");
    if (
      url.protocol !== "https:" ||
      url.host !== host ||
      !["GET", "HEAD"].includes(request.method) ||
      !token ||
      token.length > 16384
    )
      return blocked();
    let expires;
    try {
      const { payload } = await jwtVerify(token, jwks, {
        issuer,
        audience,
        algorithms: ["RS256"],
        requiredClaims: ["exp", "sub", "email"],
      });
      if (
        typeof payload.email !== "string" ||
        payload.email.toLowerCase() !== owner.toLowerCase() ||
        typeof payload.sub !== "string" ||
        !payload.sub ||
        !Number.isSafeInteger(payload.exp)
      )
        return blocked();
      expires = payload.exp * 1000;
    } catch {
      return blocked();
    }
    return servePrivate(request, assets, expires, "access");
  };
}
