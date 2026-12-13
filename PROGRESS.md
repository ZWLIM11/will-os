# WILL OS · 33/39 checklist items verified locally

**Exact next action** — The owner is handling Cloudflare. When a public preview URL is available, verify the five public routes, response headers and denial of private routes per README. Keep the Sanctuary loopback-only until separate owner-approved Access staging and login/logout tests pass.

Owner authorized all six sequential development phases on 13 Dec 2026. Base b846635. See docs/ROADMAP.md for every unchecked item, plus limitations below. Hosted preview, owner identity, logout, live integrations, real data and deployment remain unapproved or unverified. Run npm ci and npm run verify on Node 24 with Chrome. No need to repeat finished phases.

## Cross-phase local review
All six local phases were implemented in order. The 33/39 count tracks the plan's top-level checkboxes only. It does not measure release readiness or optional backlog coverage. Current source passed npm run verify including ESLint, strict TypeScript, 14 Vitest tests, source checks, two Vite builds and 22 Chrome tests. Axe scanned all 20 private routes. Corrected skipped headings on three hubs. Added stricter backup validation, verified anchors on Me-Myself, an unconfigured staging Worker, an injectable Google consent client and an optional installed-only Browser AI adapter. No model download attempted. Tests inject synthetic clients.

### Reproducibility
Verified commit 45780a0 in an independent Git clone with npm ci --ignore-scripts on Node 24.21.0 and npm 11.19.0. Installed 247 packages. npm audit reported zero known vulnerabilities. Lint, strict typing, 14 unit tests, security scans and both builds passed from the clean tree. Edge could not launch in the Windows sandbox. Rerunning in a fresh isolated headless profile outside the sandbox passed all 22 Edge cases, including axe checks on all 20 registry routes. The original checkout passed the same 22 Chrome cases. Vite reports client directive warnings from third-party packages. Tests use ephemeral browser profiles and synthetic records only.

## Still open
- P1 preview and real login/logout verification require approved isolated hosting, Access issuer, owner policy, audience and private hostname. The loopback demo is intentionally unauthenticated. No production edits.
- P5 calendar needs approved Google Identity setup, a separate test account and real grant/revoke/expiry testing. Physical phone, screen-reader and non-Chromium acceptance remain open. Simulated viewports are evidence only for the tested layout.
- P6 external AI billing and network sync are disabled. Browser AI availability varies and a real inference has not been verified. The encrypted file workflow supports selected manual transfer, not background replication.
- Deferred optional scope includes automatic statutory payroll, cloud scheduling, PDF OCR, arbitrary workbook preservation, live GitHub/Cloudflare/market feeds, remote uptime monitoring, automatic portfolio publication, video templates, advanced autonomous agents and a password manager. Use an audited password manager. Never store credentials in WILL OS. Publication review produces files only. The public gallery intentionally has no unapproved photos.
- GitHub publication authorized on 13 Dec 2026 for the six-phase implementation. Cloudflare deployment, real data and DNS changes are separate. No production configuration was changed.

### Public static build
The public-only build generates direct HTML pages, a 404 page and response headers for Cloudflare. npm run verify passed lint, type checks, 14 unit tests, security checks, both builds and 23 Chrome cases. The new browser test covers all five public routes and private/unknown URL denial locally. npm audit found zero known vulnerabilities. Cloudflare behavior has not been live-tested.

<!-- history -->

## Phase 6 · 1.0-local · 2026-12-13 (phase-6)

Added permission-scoped Companion, local date summaries and Wrapped, opt-in private search, ranked text excerpts and study prompts, manual market series, cost simulations and selective encrypted merge.

Passed lint, strict types, secret/sink checks, production builds, npm audit and 10 unit and 19 Chrome tests including permission revocation, budget denial, zero outbound provider requests and cross-profile transfer.

Outstanding — No external AI or cloud sync. File-based merge only. No credentials or automatic service activation. Keep all release gates closed.

Next at checkpoint — The owner is handling Cloudflare. When a public preview URL is available, verify the five public routes, response headers and denial of private routes per README. Keep the Sanctuary loopback-only until separate owner-approved Access staging and login/logout tests pass.


## Phase 5 · 0.5 · 2026-12-13 (phase-5)

Added year-based photo and document collections, timeline, local Story exports, travel, wardrobe, decision scores, offline PWA opt-in, workspace profiles, read-only calendar adapter and synthetic consent.

Passed lint, strict types, secret/sink checks, production builds, npm audit and 8 unit and 16 Chrome tests including 1080×1920 image headers, offline route navigation, mock consent/revocation, mobile width and local rendering checks.

Outstanding — Google OAuth wiring and real account validation blocked. Phone hardware, assistive technology and multi-browser validation outstanding. No automatic gallery publication or video editing.

Next at checkpoint — Implement permission-bounded local companion, record summaries, universal search, provider simulation and encrypted cross-profile reconciliation.


## Phase 4 · 0.4 · 2026-12-13 (phase-4)

Added timed worker utilities, synthetic HTTP tester, snippets, tracked project links and site checks, private careers and résumé drafts, reusable prompt templates.

Passed lint, strict types, secret/sink checks, production builds, npm audit and 6 unit and 12 Chrome tests. Fixed test timing to wait for persisted records before reload.

Outstanding — GitHub list and project stages are manual. No remote Cloudflare statuses, scheduled monitoring, unrestricted API targets or automatic publishing.

Next at checkpoint — Add Archive, Creative Studio, scoped calendar adapter, PWA and customizable layouts.


## Phase 3 · 0.3 · 2026-12-13 (phase-3)

Implemented session-only spreadsheet mapping and review, local templates, bilingual report compilation, safe Markdown with backlinks, PDFs and flashcards.

Passed lint, strict types, secret/sink checks, production builds, npm audit and 5 unit and 10 Chrome tests. XLSX reopened from an extensionless download after fixing file detection. Canary remained local.

Outstanding — Trusted small workbooks only. No DuckDB, OCR, PDF report generation or employer data. See architecture for limits.

Next at checkpoint — Add local developer utilities, project checks, career records and prompt library.


## Phase 2 · 0.2 · 2026-12-13 (phase-2)

Added MYR ledger and budgets, savings, manually entered payroll, subscription dates, agenda, goals, quick notes, fitness, Dexie and encrypted selective backup.

Passed lint, strict types, secret/sink checks, production builds, npm audit and 4 unit and 8 Chrome tests including XLSX/CSV downloads, privacy masking and clean-profile restore.

Outstanding — Statutory computations await official year-specific rules. No closed-app alerts, automatic recurring postings, investment projections or sensitive-data approval. Excel writer pinned to 4.1.1 after audit findings on 4.1.13.

Next at checkpoint — Build session-only Data Studio, reports and Markdown knowledge base.


## Phase 1 · 0.1 · 2026-12-13 (phase-1)

Separated public and private builds, registry, responsive shell, settings, identity launcher, signed-token guard, documentation and test harness. Me-Myself HTTP 200 read-only.

Passed lint, strict types, secret/sink checks, production builds, npm audit and 2 unit and 6 Chrome tests including axe overview, five widths, keyboard and alternate host checks.

Outstanding — Access middleware tested with ephemeral signing keys only. No hosted preview, owner sign-in or logout test. Public showcase awaits approved material.

Next at checkpoint — Add versioned local records, daily tools and encrypted portability.
