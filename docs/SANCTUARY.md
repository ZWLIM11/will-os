# The Sanctuary

## Connected website

Use [The Sanctuary](https://will-os.limziwei2004.workers.dev/app) from the lock on [WILL OS](https://will-os.limziwei2004.workers.dev/). The public pages are available to everyone. The Worker authenticates access to the dashboard, modules, browser workers and session details.

1. On the original Windows PC, double-click Activate-Sanctuary.cmd in the project root. It uses the Windows account that protected the code. Keep the terminal private. The GitHub checkout alone does not contain an activation code.
2. Copy the entire one-time code into the sign-in page at the exact HTTPS hostname above. Choose a unique 15–256 character password, repeat it and store it in your password manager. Keep both values out of chat, screenshots and logs. Close the terminal and clear your clipboard.
3. Sign out from Settings or the header. Reopen /app and sign in with the password only. The initial code is consumed on enrollment. Five failed attempts pause new attempts for up to a minute. A successful sign-in replaces the same browser session. V2 uses the policy below.
4. This is a trusted-device build. Records stay unencrypted in this browser profile after sign-out. There is no automatic import from the local demo and no sync. Rehearse with synthetic records. Use Settings for selective encrypted transfer. Never put employer data, secrets or sensitive records here.

The owner activation uses a random Ed25519 keypair generated locally. Only the verification key ships in Worker configuration. The one-time signed proof stays protected by Windows DPAPI in .will-local/activation.dpapi. The issuer discards the signing key. Preserve the original Windows profile and folder until activation. Lost activation before enrollment requires an explicitly approved new proof and verifier deployment. After enrollment a new verifier cannot replace a registered owner. There is no password reset endpoint. A lost password requires a separately authorized recovery procedure. Never delete the namespace or clear browser records as a shortcut.

The Worker stores a salted PBKDF2-SHA256 verifier with 600,000 iterations, throttling timestamps and hashes, device labels and expiry data for random 256-bit sessions. The cookie is Secure, HttpOnly, SameSite Strict and host-only. POST requests must come from the same origin. Session checks run on each protected request. Sign-out invalidates the server session and locks other tabs. Private responses use no-store. Public HTML does not execute scripts. This is password sign-in, without Cloudflare Access or MFA. For data with stronger isolation needs use an independently reviewed protected origin.

For development, use tests/connected.spec.ts with npm run verify. That test uses local Wrangler, a test-only loopback certificate, a disposable identity and no persistence. Never use the real activation in automated tests. A new independent installation needs its own activation via scripts/issue-owner.mjs on Windows, a corresponding ACTIVATION_PUBLIC_KEY and SITE_ORIGIN, and dedicated Worker and Durable Object state. Do not change the existing live identity.

## Local sign-in

Use Node 24.21 or later in the 24.x line. In the repository, install with `npm ci --ignore-scripts`, then run `npm run sanctuary`. In the standalone Windows package, extract the folder and run `Start-Sanctuary.cmd`. No package installation is needed for the prebuilt Windows folder. The server binds only to loopback.

Choose and repeat a unique 15–256 character passphrase in the terminal on first use. Input is intentionally invisible. The terminal sets the owner. There is no signup from the browser, default password or email reset. Keep the terminal open and use [The Sanctuary](http://sanctuary.localhost:4175/app) in Chrome or Edge. Sign out from the header or Settings. Closing the server invalidates the session. The unprotected synthetic demo at port 4173 is a separate origin. Browser records do not move automatically.

The first run creates a randomly salted scrypt verifier in `.will-local/owner.json` alongside the launcher. Keep the folder private and do not share a configured copy. The server keeps the V2 session list in memory. Login rotates the session. The cookie is Secure, HttpOnly and SameSite Strict, scoped to sanctuary.localhost. No other service should use this hostname on this device. Restarting the server requires signing in again. After five failed attempts, wait a minute. A separate computer or browser profile has separate records.

This gate restricts browser requests. Someone who controls this device, browser profile or source folder could still read unencrypted browser storage or change the software. Sign-out leaves the records intact. Use the encrypted backup feature and a trusted device. Run with synthetic data pending review. There is no service worker, offline bypass or API tester on this origin.

## Optional separate Cloudflare Access build

Run `npm run build:private` to produce `dist/owner/worker.mjs`. The Worker ES module contains the entire workspace. It checks a signed Access identity before responding to any page, JavaScript, stylesheet or session request. It requires **no static assets binding**. Never upload the intermediate `dist/sanctuary` tree, demo build, entire repository or Worker source file as a public static site.

The following configuration is for a future, separately approved private preview. No deployment is part of the build.

1. Use a new isolated Worker named `will-os-sanctuary` with the module above. For a local packaging check after the private build, use `npx wrangler deploy --config wrangler.sanctuary.jsonc --dry-run`. The separate config disables workers.dev and preview URLs. It has no public route. Configure a dedicated protected hostname only when authorized. The default root config targets the connected site. Do not reuse the public site or Me-Myself. Keep unprotected preview aliases off. A missing configuration returns 503.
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

## Retrying initial setup
Open /login directly after a temporary failure. If the setup form is still present, use the same code and choose your password. If only the password field appears, the account is already enrolled. Never send the code or password to support. The first unregistered form request checks the full PBKDF2 work factor using public test data and caches only a version marker. The implementation keeps the previous verifier format and avoids reliance on the native [Workers PBKDF2 iteration limit](https://github.com/cloudflare/workerd/issues/1346).

## V2 branch policy

Owner sessions have a fixed 24-hour maximum, or 30 days with explicit consent. The 2-hour idle lock applies to both. A visible tab reports an activity signal on trusted input, normally throttled to once per 30 seconds. Keystrokes and input values are never part of that signal. Polling never renews. A tab warns five minutes before lock, checks every minute and on return, and locks if verification fails. Reconnect to recheck. Local password sign-in is independent of hosted access. Changing the hosted password in Settings signs out other browsers. The Access-only adapter obeys its JWT expiry and blocks owner-password operations. Before using Access verify both application and global policy in Cloudflare. No upstream timeout changes were made.

Existing enrolled verifiers remain valid. Prior 30-minute sessions must sign in again. Fresh provisioning only uses a timestamped Ed25519 code valid for 15 minutes. Legacy unconsumed codes will no longer work on V2. Do not replace an installed key or run the provisioning script on an existing profile. Recovery requires the account administrator to verify ownership, preserve encrypted exports and approve a separate offline re-provisioning procedure. No remote reset, automatic key change or backup passphrase recovery. The activation file cannot reset an enrolled account.
