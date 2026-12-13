# WILL OS V2 · local release review · 14 December 2026

**Production update, 14 December 2026.** The owner approved direct release of main 2500270. Cloudflare deployed it successfully. The local review and proposed release sequence below predate that decision. See [the release record](../PROGRESS.md) for the live checks and remaining validation. Do not redeploy this release.

## What to open

Run `npm ci` with Node 24 in a fresh checkout. Run `npm run preview:v2` to view the local static home at [4176](http://127.0.0.1:4176/) and the synthetic demo at [4177](http://127.0.0.1:4177/app). The dedicated preview links those two loopback ports. These do not provide private authentication. Use `npm run sanctuary` for the separate local owner server on sanctuary.localhost:4175 with a local password. Confirm which profile and origin you are using before entering anything. Keep personal records out of development.

| Area | Implementation | Evidence and scope |
|---|---|---|
| Owner access | server/sessions.mjs, site.mjs, owner.mjs and src/app/Session.tsx | Server clock checks at every protected request. Explicit trust, rotation, expiry, warning, device history, revocation, logout and hosted password change. No change to production credentials. |
| Public pages | src/identity.ts, public.tsx and scripts/public.mjs | Eight destinations on five public routes. No private module imports or visitor scripts. Me-Myself books, games, photography and food remain at their original addresses. The gallery demonstrates the original landscape. No new photo rights or biography assumed. |
| Private workspace | src/index.tsx, Workspace.tsx and modules/Daily, Capture, Controls | Authenticated builds defer the workspace module until verification. Local activity counts use recorded dates. Pin, reorder and hide cards per profile. Start Ctrl/Cmd+K or Quick capture in the header. Only task and note capture support opt-in draft recovery. |
| Data and tools | src/database, components/Records, modules/Finance, Vault, Career, Studio and Pipeline | Existing indexed table and version 1 envelope. Manual gross and net entries, monthly and annual reports, EPF history and net worth snapshots. Reusable sheet steps store column definitions and operations only. Workbooks are imported as values without formula execution. |
| Coding | modules/Codex.tsx, codexModel.ts and scripts/codex-probe.mjs | Level A is manual. Review the separate [Codex test record and approval limits](CODEX_INTEGRATION.md) before any runtime work. |
| Personal collections | modules/Collections, Creative, Archive and Planner | Manual progress, linked receipts, warranties, visits, offline coordinate plot, private archive and separate derivatives, summaries by month or year. No scraping or external maps. |

## Acceptance and release boundaries

The original phase checklist and the V2 roadmap have different scopes. Preserve the six earlier external acceptance gates. Chrome and Edge checks use automated browser profiles. Physical touch, real account access, authenticated preview deployment, production CPU and throttling under load, and backup recovery on the owner's device require separate validation. Revisit these before relying on real or employer data. The current origin still stores plaintext IndexedDB records. Anyone controlling the browser profile may read them. Encrypted exports protect only the exported file. Retain the backup passphrase separately.

1. Before any deployment, obtain approval for the intended destination. Use a separate disposable Cloudflare preview with its own hostname, owner object and fresh test-only public key. Do not reuse production authentication state or sign in with the real account. No remote preview was created here.
2. Run `npm run verify`, `npm run check:cloudflare` and `npm audit`. Review all failures and confirm every public route works. Confirm direct requests for the private HTML, scripts and APIs fail before sign-in and after logout. Test the owner warning, two-device revocation and password change with throwaway identities.
3. Only after production approval, preserve the deployed Worker name, existing Durable Object namespace and credentials, and use the current Workers Builds settings with `npm run build:public` and Wrangler. The only public assets directory is dist/public. Do not upload other output directories as public files or merge this branch to main prematurely. A release invalidates legacy sessions. Review the 15-minute code change in [SANCTUARY.md](SANCTUARY.md) if the owner is still unenrolled.
4. Verify signed-out boundaries first. Only the owner should enter the existing password. Keep the original deployment available for rollback. Avoid rolling back a password change or reviving legacy session state. Do not delete the Durable Object namespace, clear a browser profile or overwrite private records.

## Deferred work

Google read-only calendar consent remains simulated pending OAuth registration, origin configuration and permission. Project checks are manual or same-origin. No live GitHub data sync, remote execution, live market feed, paid API, remote companion, automatic sync or unattended notification service was activated. Use selected encrypted transfer for other devices. Payroll projections require dated, independently checked Malaysian rules before use. Full Codex execution needs a separately authorized, isolated runtime and repository. No real approval, resume or external write flow was tested. Local features remain usable independently.

Use [PROGRESS.md](../PROGRESS.md) for actual commands, results and the next action. The earlier V1 portable files outside the checkout were not repackaged. Build this branch from source to run V2.
