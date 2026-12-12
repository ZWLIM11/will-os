import { it, expect } from "vitest";
import { apps, validate } from "../src/app/registry";
import { identity } from "../src/identity";
import { protect } from "../server/access.mjs";
import { generateKeyPair, SignJWT } from "jose";
it("rejects duplicate routes and unapproved links", () => {
  expect(() => validate([...apps, apps[0]], identity.url)).toThrow();
  expect(() => validate(apps, "https://example.org")).toThrow();
});
it("requires signed owner identity on private routes", async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const config = {
    issuer: "https://test.cloudflareaccess.com",
    host: "private.invalid",
    audience: "app",
    owner: "owner@example.invalid",
  };
  const gate = protect(config, { fetch: () => new Response("OK") }, publicKey);
  const token = (email: string, exp = "2m") =>
    new SignJWT({ email })
      .setProtectedHeader({ alg: "RS256" })
      .setSubject("user")
      .setIssuer(config.issuer)
      .setAudience(config.audience)
      .setExpirationTime(exp)
      .sign(privateKey);
  const check = async (value = "", host = config.host, path = "/app") =>
    (
      await gate(
        new Request("https://" + host + path, {
          headers: { "Cf-Access-Jwt-Assertion": value },
        }),
      )
    ).status;
  expect(await check()).toBe(403);
  expect(await check(await token("other"))).toBe(403);
  expect(await check(await token(config.owner, "-1h"))).toBe(403);
  const valid = await token(config.owner);
  expect(await check(valid, "alt.invalid")).toBe(403);
  expect(await check(valid)).toBe(200);
  expect(await check(valid, config.host, "/api")).toBe(404);
});
