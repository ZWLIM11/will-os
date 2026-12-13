# WILL OS
My World. Redefined.

## Owner sign-in

Use Node 24.21 or later in the 24.x line. Run `npm ci --ignore-scripts` then `npm run sanctuary`. Or extract the Windows package and run `Start-Sanctuary.cmd`. On first launch set a unique 15–256 character passphrase in the terminal. Visit [The Sanctuary](http://sanctuary.localhost:4175/app) in Chrome or Edge. Keep that terminal open. This is a loopback-only sign-in. Records stay unencrypted in this browser profile after sign-out. Use synthetic data while hosted acceptance and privacy review are pending. See the [owner guide](docs/SANCTUARY.md).

## Unauthenticated demo

Local **synthetic-only** development. Node 24 and npm. Install with `npm ci`. Run `npm run dev` to build and serve the public site at http://127.0.0.1:4172 and the separate Sanctuary demo at http://127.0.0.1:4173/app. Restart after source edits. No login in loopback demo. Never forward these ports.
Run `npm run verify` (lint, strict types, unit, security, production build, Playwright with installed Chrome) and `npm audit`. See PROGRESS.md for evidence, docs/SECURITY.md for release gates. The demo is for local development only.

## Cloudflare public site

[The public site](https://will-os.limziwei2004.workers.dev/) is live from `main` on the `will-os` Worker. Keep Me-Myself on its existing service. Use Node 24, build command `npm run build:public`, and publish **only** `dist/public`. The public site needs no secrets. Use the output as the [Workers Static Assets directory](https://developers.cloudflare.com/workers/static-assets/) or the [Pages build output directory](https://developers.cloudflare.com/pages/get-started/git-integration/). Leave SPA fallback off. All paths on main trigger a build. Obtain production approval before future updates.

For the connected Worker `will-os`, use the repository root, build command `npm run build:public` and the configured deploy command `npx wrangler deploy --name will-os --assets ./dist/public --compatibility-date 2026-12-13`. The pinned Wrangler reads [wrangler.jsonc](wrangler.jsonc) directly and skips Vite project detection. Its only assets directory is `./dist/public`. Unmatched requests use [Cloudflare 404-page handling](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/). For a local check use `npm run build:public` then `npx wrangler deploy --dry-run`. After building both targets, `npm run check:cloudflare` checks both without uploading. Pushing to the configured production branch can deploy automatically and requires approval. Rebuilding an old revision without the config will repeat the original failure.

Test direct visits to `/`, `/me-myself`, `/portfolio`, `/playground` and `/gallery`. Verify `/app`, `/app/settings`, `/api/demo` and `/sw.js` all return HTTP 404. Check response headers on the deployed hostname. [Cloudflare routing](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/) serves the generated HTML files on clean URLs.

**Never publish the repository root, all of dist, or dist/production as public assets.** The Sanctuary requires a separate hostname with owner-only Access enforcement and verified login, logout and alternate-host denial. See [staging boundaries](docs/ARCHITECTURE.md) and [release gates](docs/SECURITY.md).

## Using the modules
Start with Overview or Ctrl/⌘ K. Life → Finance starts masked. Toggle privacy mode to create sample amounts. Treat assets and liabilities as single balances, editing each when it changes. Use Settings to export and verify an encrypted backup. The workspace is origin-specific.
Work → Data Studio accepts header-first spreadsheets or pasted rows. Configure columns, inspect the preview, then apply. Work Journal compiles the filtered entries in the selected week or month. Knowledge Vault supports [[Title]] links and offline flashcards.
Developer Lab includes worker-based JSON, regex, Base64 and SQL tools, a local API echo, manual projects and a local prompt workbench. Career résumé drafts and publication review files never publish themselves.
## Personal ecosystem
Archive filters memories by year, tag or collection. Creative Studio processes up to six local raster images. Story layouts crop to fill. Resize uses the first image. Review metadata and visible information before sharing a copy. No publishing API exists. Life → Personal tools stores travel itineraries, outfits and decision scores. Settings configures focus, widget order by profile, navigation visibility and optional loopback offline code caching. Browser install availability varies. Google Calendar uses synthetic consent and revocation only.
## Intelligence and transfers
Enable Companion, then check only the permissions you want. Try “open vault” or “remind me to stretch”. Scope Day, Week and Wrapped to selected categories. AI Studio includes local text extraction and recall practice. Browser AI is optional and requires a compatible, preinstalled on-device model. A provider simulation illustrates cost limits with zero external processing. The Market Terminal is a manual sample watchlist.
In Settings opt in to private record search. To move records, generate an encrypted backup on the source. On the receiving profile choose Merge from another device, select modules and review conflicts. Restore is separate and replaces all records. Read docs/SECURITY.md before any operation.
## Resume from the portable Git bundle
If you received the portable handoff, WILL-OS.bundle contains the feature branch, base branch and all six tags. With Git and Node 24 installed, run the following from the directory containing the bundle. Choose an unused destination.

```powershell
git clone -b feature/will-os .\WILL-OS.bundle will-os-restored
Set-Location .\will-os-restored
npm ci --ignore-scripts
npm run verify
npm audit
npm run dev
```

The restored clone points to the bundle as its Git origin. The original remote is https://github.com/ZWLIM11/will-os.git . Cloud deployment requires separate approval. The bundle contains source and commit history only. It excludes generated assets, installed dependencies, test outputs, credentials and local user data. The tests use separate loopback ports 4272, 4273 and 4275. For the newer Sanctuary handoff, clone `WILL-OS-Sanctuary.bundle` with `-b feature/sanctuary-auth` and use `npm run sanctuary` for owner sign-in.
