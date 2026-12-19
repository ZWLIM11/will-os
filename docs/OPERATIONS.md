# Operating WILL OS

[Project home](../README.md) · [Documentation](README.md) · [Recovery guide](RECOVERY.md)

## Run Codex on your Windows PC

Open [Codex Command Center](https://will-os.limziwei2004.workers.dev/app/lab/codex) in the signed-in workspace on the PC with **WILL OS Codex** in the tray. Windows starts the companion when you sign in. Allow local network access for this site if prompted. Select a project, review any files and approve a turn. ChatGPT sign-in and available plan usage are required. No PowerShell window or separate code is needed for the installed companion.

For a new PC or a reinstall see [Windows setup and privacy](CODEX_INTEGRATION.md). The older manual launcher remains available independently.

## V2 local previews

Use Node 24.21 or newer in the 24.x line and npm ci. Run `npm run preview:v2` for the [loopback launcher](http://127.0.0.1:4176/), [synthetic demo](http://127.0.0.1:4177/app) and [manual Command Center](http://127.0.0.1:4177/app/lab/codex). This explicit preview mode opens an unauthenticated second loopback origin for synthetic examples only. Use npm run sanctuary to test password sign-in on the private loopback origin.

Read [V2 scope](../WILL_OS_V2_ENHANCEMENT_PLAN.md), [progress and outstanding work](../PROGRESS.md), [session migration](SANCTUARY.md) and [Codex integration](CODEX_INTEGRATION.md). The real synthetic Codex demonstration is separate from test automation and its single-use authorization has been consumed.

## Sign in online

Open [The Sanctuary](https://will-os.limziwei2004.workers.dev/app) using the lock on the [public site](https://will-os.limziwei2004.workers.dev/). For first use, run Activate-Sanctuary.cmd from the original Windows checkout as the owner. Enter the one-time code there and set a unique password of 15–256 characters. Subsequent sign-ins only use the password. Keep the code private. [Security and recovery](SANCTUARY.md) explains setup on a trusted device, offline storage and limitations.

## Local owner sign-in

Use Node 24.21 or later in the 24.x line. Run `npm ci --ignore-scripts` then `npm run sanctuary`. Or extract the Windows package and run `Start-Sanctuary.cmd`. On first launch set a unique 15–256 character passphrase in the terminal. Visit [The Sanctuary](http://sanctuary.localhost:4175/app) in Chrome or Edge. Keep that terminal open. This is a loopback-only sign-in. Records stay unencrypted in this browser profile after sign-out. Use synthetic data while hosted acceptance and privacy review are pending. See the [owner guide](SANCTUARY.md).

## Unauthenticated demo

Local **synthetic-only** development. Node 24 and npm. Install with `npm ci`. Run `npm run dev` to build and serve the public site at http://127.0.0.1:4172 and the separate Sanctuary demo at http://127.0.0.1:4173/app. Restart after source edits. No login in loopback demo. Never forward these ports.
Run `npm run verify` (lint, strict types, unit, security, production build, Playwright with installed Chrome) and `npm audit`. See PROGRESS.md for evidence, docs/SECURITY.md for release gates. The demo is for local development only.

## Connected Cloudflare site

The public Worker serves a script-free identity site, the sign-in page and individually protected private routes. The public static directory is dist/public. The connected Worker imports protected assets from dist/connected at build time. Never serve that directory directly. The Worker requires a SQLite-backed Durable Object for owner authentication state. Personal records remain in the browser. No Me-Myself deployment changes.

For the connected Worker `will-os`, use the repository root, build command `npm run build:public` and the configured deploy command `npx wrangler deploy --name will-os --assets ./dist/public --compatibility-date 2026-12-13`. The pinned Wrangler reads [wrangler.jsonc](../wrangler.jsonc) directly and skips Vite project detection. Its only assets directory is `./dist/public`. Unmatched requests use [Cloudflare 404-page handling](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/). For a local check use `npm run build:public` then `npx wrangler deploy --dry-run`. After building both targets, `npm run check:cloudflare` checks both without uploading. Pushing to the configured production branch can deploy automatically and requires approval. Rebuilding an old revision without the config will repeat the original failure.

Check /, /me-myself, /portfolio, /playground and /gallery for public HTML. In a fresh profile /app and /app/settings should redirect to /login. Private assets and /api/session must return 401 while signed out. /api/demo and /sw.js must return 404.

**Never publish the repository root or all of dist as public assets.** See [architecture](ARCHITECTURE.md) and [security](SECURITY.md).

## Using the modules
Start with Overview or Ctrl/⌘ K. Life → Finance starts masked. Toggle privacy mode to create sample amounts. Treat assets and liabilities as single balances, editing each when it changes. Use Settings to export and verify an encrypted backup. The workspace is origin-specific.
Work → Data Studio accepts header-first spreadsheets or pasted rows. Configure columns, inspect the preview, then apply. Work Journal compiles the filtered entries in the selected week or month. Knowledge Vault supports [[Title]] links and offline flashcards.
Developer Lab includes worker-based JSON, regex, Base64 and SQL tools, a local API echo, manual projects and a local prompt workbench. Career résumé drafts and publication review files never publish themselves.

## Personal ecosystem
Archive filters memories by year, tag or collection. Creative Studio processes up to six local raster images. Story layouts crop to fill. Resize uses the first image. Review metadata and visible information before sharing a copy. Public gallery publication requires separate approval in Gallery Manager. Life → Personal tools stores travel itineraries, outfits and decision scores. Settings configures focus, widget order by profile, navigation visibility and optional loopback offline code caching. Browser install availability varies. Google Calendar uses synthetic consent and revocation only.

## Intelligence and transfers
Enable Companion, then check only the permissions you want. Try “open vault” or “remind me to stretch”. Scope Day, Week and Wrapped to selected categories. AI Studio includes local text extraction and recall practice. Browser AI is optional and requires a compatible, preinstalled on-device model. A provider simulation illustrates cost limits with zero external processing. The Market Terminal is a manual sample watchlist.
In Settings opt in to private record search. To move records, generate an encrypted backup on the source. On the receiving profile choose Merge from another device, select modules and review conflicts. Full replacement requires a complete backup, a verified checkpoint and explicit confirmation. Read docs/SECURITY.md before any operation.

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

See [V2 release review](V2_RELEASE.md) for implementation coverage, verification scope and remaining activation gates.
