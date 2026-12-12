# WILL OS
My World. Redefined.

Local **synthetic-only** development. Node 24 and npm. Install with `npm ci`. Run `npm run dev` to build and serve the public site at http://127.0.0.1:4172 and the separate Sanctuary demo at http://127.0.0.1:4173/app. Restart after source edits. No login in loopback demo. Never forward these ports.
Run `npm run verify` (lint, strict types, unit, security, production build, Playwright with installed Chrome) and `npm audit`. See PROGRESS.md for evidence, docs/SECURITY.md for release gates. No deployment configured.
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
The included WILL-OS.bundle contains the feature branch, base branch and all six tags. With Git and Node 24 installed, run the following from the directory containing the bundle. Choose an unused destination.

```powershell
git clone -b feature/will-os .\WILL-OS.bundle will-os-restored
Set-Location .\will-os-restored
npm ci --ignore-scripts
npm run verify
npm audit
npm run dev
```

The restored clone points to the bundle as its Git origin. The original remote is https://github.com/ZWLIM11/will-os.git . Publishing requires separate approval. The bundle contains source and commit history only. It excludes generated assets, installed dependencies, test outputs, credentials and local user data. Stop the local preview before testing because both commands bind the same loopback ports.
