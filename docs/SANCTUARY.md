# The Sanctuary

## Local sign-in

Use Node 24.21 or later in the 24.x line. In the repository, install with `npm ci --ignore-scripts`, then run `npm run sanctuary`. In the standalone Windows package, extract the folder and run `Start-Sanctuary.cmd`. No package installation is needed for the prebuilt Windows folder. The server binds only to loopback.

Choose and repeat a unique 15–256 character passphrase in the terminal on first use. Input is intentionally invisible. The terminal sets the owner. There is no signup from the browser, default password or email reset. Keep the terminal open and use [The Sanctuary](http://sanctuary.localhost:4175/app) in Chrome or Edge. Sign out from the header or Settings. Closing the server invalidates the session. The unprotected synthetic demo at port 4173 is a separate origin. Browser records do not move automatically.

The first run creates a randomly salted scrypt verifier in `.will-local/owner.json` alongside the launcher. Keep the folder private and do not share a configured copy. The server holds a single random session in memory for 30 minutes. Login rotates the session. The cookie is Secure, HttpOnly and SameSite Strict, scoped to sanctuary.localhost. No other service should use this hostname on this device. Restarting the server requires signing in again. After five failed attempts, wait a minute. A separate computer or browser profile has separate records.

This gate restricts browser requests. Someone who controls this device, browser profile or source folder could still read unencrypted browser storage or change the software. Sign-out leaves the records intact. Use the encrypted backup feature and a trusted device. Run with synthetic data pending review. There is no service worker, offline bypass or API tester on this origin.

## Private Cloudflare build

Run `npm run build:private` to produce `dist/owner/worker.mjs`. The Worker ES module contains the entire workspace. It checks a signed Access identity before responding to any page, JavaScript, stylesheet or session request. It requires **no static assets binding**. Never upload the intermediate `dist/sanctuary` tree, demo build, entire repository or Worker source file as a public static site.

The following configuration is for a future, separately approved private preview. No deployment is part of the build.

1. Use a new isolated Worker named `will-os-sanctuary` with the module above. For a local packaging check after the private build, use `npx wrangler deploy --config wrangler.sanctuary.jsonc --dry-run`. The separate config disables workers.dev and preview URLs. It has no public route. Configure a dedicated protected hostname only when authorized. The default root config always targets the public site. Do not reuse the public site or Me-Myself. Keep unprotected preview aliases off. A missing configuration returns 503.
2. Enable [Cloudflare Access for the Worker](https://developers.cloudflare.com/workers/configuration/cloudflare-access/). Protect the entire Worker including every hostname, path and version. Use an exact owner email allow policy and an identity provider with MFA. Review policy precedence, exclude bypass policies and keep other identities denied. Use a short session duration.
3. Set the following server-side variables. No VITE-prefixed settings or frontend keys are needed.

| Name | Value |
| --- | --- |
| PRIVATE_HOST | The one allowed lowercase hostname without scheme or path |
| ACCESS_ISSUER | HTTPS team origin ending in .cloudflareaccess.com, no trailing slash |
| ACCESS_AUD | Application audience (AUD) from that Access application |
| OWNER_EMAIL | Exact email of the allowed owner, stored as a Worker secret |

4. Check a signed-out direct visit and a built asset URL in a fresh profile. Neither should return the private content. Verify alternate host denial, disallowed identity, owner login, route reload, private no-store responses, expiry, logout and back navigation. Sign-out uses [Cloudflare's logout endpoint](https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/session-management/) and can affect other Access applications. App sign-out also locks other open tabs at this origin.
5. If any check fails, disable the new Worker route and investigate before re-enabling. Keep Access enforcement in place. Do not test with personal records.

Local Node passphrases are never sent to Cloudflare. Hosted authentication uses [Access JWT validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) and no password fallback. `tests/private.spec.ts` exercises both the local server and the compiled Worker with ephemeral keys and synthetic identities. This does not verify a real identity provider or deployed policy.
