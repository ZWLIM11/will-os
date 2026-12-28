Verified tasks: 33/39 (task count only). Owner authorized all six local phases. See PROGRESS.md for scope, acceptance evidence and open release gates. Commit references use local tags phase-N.

Private photo editing and iPhone installation · Exercise Archive insertion, Gallery draft receipts, original preservation, rotation and the [removable shortcut](IPHONE_INSTALL.md). Keep physical device acceptance separate from browser checks. See [Gallery](GALLERY.md).

Creative Studio · Local iPhone crop and zoom, full-screen preview, and image export. Synthetic checks cover safe areas, touch gestures, rotation, download contents and retry. Check the local export sheet, file-only sharing and download fallback. Test the native Save Image action on an iPhone separately. See [the release record](../PROGRESS.md).

Device sync · [Windows and iPhone](DEVICE_SYNC.md). Structured records, encrypted snapshots, conflict review and collapsible Sanctuary navigation.

V3.6 · [Daily reliability and recovery](V36_SANCTUARY.md) — A task completion, B drafts and dates, C backup coverage, D independent recovery. No live migration or sync.

V3.5 · [Private Sanctuary](V35_SANCTUARY.md) — A ordinary recovery, B interrupted operations, C receiver settings, D first entry and retry. Track hardware evidence separately.

Gallery Manager connects Archive to Me-Myself Photography. See docs/GALLERY.md for the administrator flow, media limits, isolated storage and test coverage. Keep local archive backups separate.


The December 2026 interface review covers the responsive Me-Myself home, consistent public descriptions, four appearance options and clearer workspace states. Keep the cross-site checks in PROGRESS.md for future releases.


### WILL ecosystem v1

Shared contract, Me-Myself adoption, automated checks and isolated previews complete on feature branches. Both main branches were deployed with owner approval on 14 December 2026 and live checks passed. See PROGRESS.md.

### Phase 1 — Foundation (v0.1, suggested Week 1)

**Goal:** A deployable, responsive shell with the existing app launcher and a secure private workspace boundary.

- [x] Create or initialize the new WILL OS GitHub repository, with owner approval.
- [x] Build responsive dashboard and navigation (desktop/tablet/mobile).
- [x] Create reusable design system, tokens, components and theme handling.
- [x] Integrate Me-Myself as an existing external application; preserve original site.
- [x] Implement private workspace authentication architecture and enforce access before any real private data is used.
- [ ] Deploy a preview to Cloudflare only with the owner's approval; verify access configuration.

Supporting implementation tasks:

- [x] Read existing repository instructions and inspect the environment before scaffolding.
- [x] Create the required documentation files and define the typed application registry.
- [x] Implement public landing/identity links and private overview with distinct boundaries.
- [x] Add clear planned/disabled states for future modules; no fake metrics or working-looking inert buttons.
- [x] Add keyboard navigation, mobile menu, focus indicators, reduced-motion support and error boundaries.
- [x] Establish lint, typecheck, unit tests, production build and basic end-to-end checks.
- [ ] Test direct URL access, alternate URLs, owner-only authorization and logout behavior if authentication is configured.
- [x] Document setup, limitations, preview configuration and any unresolved security blockers.

**Exit criteria:** the shell builds and navigates correctly; registry links work; existing Me-Myself is untouched; mobile and desktop layouts are usable; public/private access is verified before release; no real sensitive information is used; future modules are clearly identified as planned. If external authentication credentials or hosting setup are unavailable, finish a synthetic local-only development shell, mark production deployment blocked, and document the exact missing steps.

**Explicitly defer:** finance calculations, actual expense storage, work datasets, real calendar OAuth, AI APIs, media archive, advanced analytics and cloud synchronization. Do not build all future screens at once beyond lightweight placeholders.

### Phase 2 — Daily Life (v0.2, suggested Week 2)

**Goal:** First genuinely useful daily personal tools, backed by local persistence.

- [x] Personal finance dashboard (MYR, income/expense views, savings and budget summaries).
- [x] Income and expense tracker, filters, edit/delete and CSV/XLSX exports.
- [x] Task manager and daily goals.
- [x] Quick notes.
- [x] Local database, versioned schema and backup/restore system.

Additional backlog: subscription tracking, salary/payroll estimates after official rule verification, basic privacy mask, finance charts, initial fitness logging and settings improvements. If payroll integration is not ready, offer manual deductions rather than inaccurate calculations. Implement encrypted backup before sensitive real-world use.

**Exit criteria:** local CRUD persists, numerical totals are tested, timezone and currency defaults work, exported records match inputs, backups restore in a clean browser profile, and no private payloads leave the device by default.

### Phase 3 — Professional Tools (v0.3, suggested Weeks 3–4)

**Goal:** Deliver time-saving work and knowledge tools.

- [x] Private data-entry workspace with custom templates and keyboard navigation.
- [x] Excel/CSV import and export.
- [x] Data validation, classification rules, cleaning, duplicate review, merge/comparison.
- [x] Daily work journal, bilingual 日结/周报/月报 templates.
- [x] Knowledge vault with local Markdown notes, search and tags.

Additional backlog: PDF organization, local flashcards, local analytics (DuckDB-Wasm if justified), session-only processing, worksheet previews, configurable export and knowledge links.

**Exit criteria:** test using synthetic datasets; imports/exports are correct; review transformations before destructive edits; network tests show no imported records leave the browser; journal reports use actual selected entries; private notes render safely. Do not use employer data until policy and approval are confirmed.

### Phase 4 — Developer Lab (v0.4, suggested Weeks 5–6)

**Goal:** Make WILL OS a home for development, technical learning and projects.

- [x] GitHub project dashboard and repository links.
- [x] Developer utilities: JSON, regex, SQL, Base64 and API tools.
- [x] Career and skill tracker.
- [x] Prompt management.
- [x] Website monitoring with clearly defined online/scheduled limitations.

Additional backlog: command palette, reusable snippets, optional deployment status, project changelogs, portfolio publication workflow and career resume exports.

**Exit criteria:** offline tools work without APIs; external integrations handle missing credentials/permissions/rate limits; statuses are grounded in actual results; no tokens appear in browser bundles or logs; career records stay private by default.

### Phase 5 — Personal Ecosystem (v0.5, suggested Weeks 7–8)

**Goal:** Broaden day-to-day utility, creative capabilities and device support.

- [ ] Google Calendar integration (read-only initially, explicit OAuth setup).
- [x] Photography archive and year-based timeline.
- [x] Instagram Story layout maker (9:16, source-preserving local export).
- [x] Progressive Web App support and deliberate offline/cache policy.
- [ ] Performance and accessibility testing across supported devices.

Additional backlog: custom widgets, focus mode, workspace profiles, time capsules, travel planner, wardrobe, fitness enhancements, archive filters and selected public gallery. Assess storage, cache, authentication and backup interactions before enabling offline private content.

**Exit criteria:** calendar consent and revocation tested, timezone handling verified, photos are not auto-uploaded, original images remain untouched, offline behavior matches documentation, and mobile performance/accessibility is validated.

### Phase 6 — Intelligence (v1.0+, future expansion)

**Goal:** Add optional intelligence without compromising privacy or core reliability.

- [ ] Optional AI assistant with provider choice and explicit cost/permission controls.
- [x] Digital companion with customizable gentleman/fantasy-robot appearance.
- [x] Natural language commands with restricted, authorized actions.
- [x] Daily/weekly summaries and annual Wrapped from actual recorded data.
- [ ] Optional secure cross-device synchronization with explicit data selection.

Additional backlog: AI question generation, model comparison, token/API cost dashboard, reusable workflows and custom agents, universal search, market terminal, broader application integrations and time machine features.

**Exit criteria:** core app works without AI; AI operations show data destinations and consent; action execution is verified and sensitive actions require confirmation; sync is opt-in with documented conflict resolution, deletion, export and privacy implications. Assess separate API charges and hosting limits before enabling paid resources.


## Local checkpoint index
| Phase | Local commit | Unit / Chrome checks at checkpoint | Remaining gate |
|---|---|---|---|
| 1 | 84f38c0 | 2 / 6 | Preview, hosted identity and logout |
| 2 | 1320e3c | 4 / 8 | Verified payroll year and sensitive-data approval |
| 3 | e14519f | 5 / 10 | Trusted small sheets only |
| 4 | 572a090 | 6 / 12 | Remote provider permissions |
| 5 | fa31c6e | 8 / 16 | Live OAuth, physical device testing |
| 6 | 2529e7e | 10 / 19 | Live model and remote synchronization |
Counts are cumulative at each tag. The owner authorized development for phases 1–6. No production approval, paid resources or PR. See PROGRESS.md for subsequent review and remaining work.

### Owner access follow-up · 2026-12-13
Local owner enrollment, protected files, expiry, alternate-host denial and logout have browser coverage. The separately compiled Worker has signed identity tests. Both Cloudflare configurations have local dry runs. Keep the hosted preview and real authentication checks open until isolated staging verifies the live identity provider, Access policies, alternate addresses and logout. See [The Sanctuary](SANCTUARY.md).

### Public release · 2026-12-13
The public Worker for be5bae4 passed live route and isolation checks recorded in PROGRESS.md. Private hosted preview and Access acceptance remain open.

### Connected site · 2026-12-13
Owner approved deployment of the same-site password option. All 20 protected app routes passed local Cloudflare tests. Real owner activation and live authenticated acceptance are distinct from these synthetic checks. Leave the six pending gates open.

Connected production release 9e3a7db verified for public and unauthenticated visitors. Owner enrollment, real authenticated login/logout and device acceptance remain open.

Owner sign-in repair tested against the stored verifier format and a disposable Cloudflare runtime. Owner-controlled live setup and sign-out remain separate acceptance tasks.

## V2 development roadmap · see WILL_OS_V2_ENHANCEMENT_PLAN.md

Original 33/39 measures the six historical phases. Each row below requires working behaviour and test evidence in PROGRESS.md.

| ID | Required scope and gates | State |
|---|---|---|
| V2.1 | §§1,6,10 baseline, access, sessions, security, data protection | Local checks passed |
| V2.2 | §2 launch registry, public collections and verified external references | Local checks passed |
| V2.3 | §3 daily workspace, widgets, capture, privacy and recovery | Local checks passed |
| V2.4 | §4 end-to-end domain workflows and exports | Local workflows tested |
| V2.5 | §§5,7 search, commands, alerts, themes, accessibility and offline | Local checks passed |
| V2.6 | §11 Codex Level A, controlled runtime and threat model | In-page chat deployed at 833fb13. Windows Startup shortcut installed and launched. Two earlier real read-only turns covered the shared adapter. The new browser transport uses synthetic tests. Owner sign-in, next Windows sign-in and live chat remain unverified. Tool access, writes, durable provider threads and hosted Level C remain gated. |
| V2.7 | §§4,8 media, possessions, travel, creative, analytics and companion | Local workflows tested |
| V2.8 | §§8,9,12,13 integration, performance, release and handoff | 2500270 live · public and signed-out checks passed · owner sign-in and physical device checks pending |

See [V2 release review](V2_RELEASE.md) for the test boundaries, deployment sequence, manual configurations and outstanding live checks.

V3.1 trust research is tracked in [the V3 task register](ROADMAP_V3.md). The legacy count is unchanged.

V3.2 follows the [review](V32_REVIEW.md) in order. Track evidence in [V3 roadmap](ROADMAP_V3.md) and PROGRESS.md. The original phase fraction remains historical.

V3.2 A–D are implemented locally. E has an offline rehearsal and a [physical acceptance checklist](V32_READINESS.md). Hold live migration.
