# WILL OS — V2 Enhancement & Codex Integration Specification

**Owner:** Will
**Date:** 13 December 2026
**Status:** Implementation brief for the existing project; not a claim that features are already implemented.
**Target:** A polished, secure, functional personal digital operating system.
**Live WILL OS:** https://will-os.limziwei2004.workers.dev/
**Existing Me-Myself:** https://me-myself.limziwei2004.workers.dev/

## 0. Read this first — instructions for Codex

Continue the existing WILL OS project, rather than creating a replacement. Read this entire specification and `WILL_OS_MASTER_PLAN.md`, `AGENTS.md`, `PROGRESS.md`, `CHANGELOG.md`, `README.md` and any architecture, design, security and roadmap documents that exist. Inspect the repository, current branch, Git status, recent commits, package lock, routes, deployment configuration, authentication, database schema, existing tests and deployed site. Preserve unrelated user changes. If documents are missing, create them from verified repository facts. This is a supplemental enhancement specification: retain original requirements and use the more specific security/session requirements here where they conflict. Record other conflicts rather than silently discarding requirements. The owner wants all feasible phases completed incrementally, not a rewrite or an endless placeholder dashboard. Proceed through independent tasks without routine approval; stop for destructive operations, credentials, security decisions that materially change trust boundaries, paid services or production deployment approval. No paid integration is authorized by this document.

For each feature, classify as **verified existing / incomplete / absent / blocked / implemented and tested**. Do not infer functionality from the presence of a page. If a private page cannot be accessed, use a local test owner and synthetic data; never bypass real authentication. Reuse working architecture and pinned dependencies; do not migrate frameworks, storage or deployment just for novelty. Prefer functional vertical slices, then test and checkpoint before moving on. Update the master plan, roadmap and progress documents to include the new work. Do not duplicate existing functionality or drop existing features.

### Baseline and limitations

The public homepage was inspected on 13 December 2026. It presents WILL branding, the tagline “My World. Redefined.”, a link to Me-Myself, navigation for Home, Me-Myself, Portfolio, Playground, Gallery and The Sanctuary, and an owner sign-in entry. The prior review describes public pages as predominantly gateways and the sign-in as showing activation, password setup and a 30-minute session. Verify these details against the current source and live UI; the authenticated dashboard, session implementation, rendered animations, visual responsiveness and actual security have not been independently audited for this brief. All dashboard numbers and layout examples below are fictional. Do not claim to have implemented or validated anything based on this brief alone.

## 1. Current website assessment and audit

| Area | Baseline from prior review | Target |
|---|---|---|
| Home | Public entry available | Distinctive identity and meaningful interactions |
| Me-Myself | External link | Unified launcher and shared branding, preserving original deployment |
| Portfolio | Public route listed | Native project showcase |
| Playground | Public route listed | Interactive game library |
| Gallery | Public route listed | Native photography experience |
| The Sanctuary | Owner sign-in entry | Functional private dashboard and secure convenient session |
| Branding | Existing WILL identity | Consistency with module-specific layouts |

Audit actual URLs, redirects, assets, metadata, navigation, keyboard access, empty/error states and mobile behaviour. Identify broken links, excessive redirects, placeholder statistics, unimplemented buttons, duplicate code and public/private boundaries. Capture before/after screenshots in local test reports if browser tooling is available. Do not claim screenshots or metrics if unavailable. Establish a route and module inventory with data sources, authentication requirements, existing status, tests and next tasks. Preserve current functionality and existing public URLs. Record scope and baseline in `PROGRESS.md`.

## 2. Public ecosystem — native application launcher

### 2.1 Purpose and branding

- **Me-Myself:** the person, story, interests and existing experiences.
- **WILL OS:** the overarching digital ecosystem, application launcher, project and creative showcase.
- **The Sanctuary:** private authenticated daily workspace.
- Retain `W I L L .`, `WILL OS / MMXXVI`, “My World. Redefined.” and the public/private distinction; proposed hero alternative: “A world of my own.” with “Identity. Curiosity. Creation.”
- Retain Me-Myself's existing repository and production deployment. Initially link to it; integrate selected native previews only after auditing compatibility, permissions, assets and source access. Avoid copying a whole app or using fragile iframe embedding. Do not bypass framing policies. Keep external links obvious, safe and functional.

### 2.2 Public launcher layout

Desktop: restrained header with wordmark, year, navigation and owner entry; editorial hero; bento app grid; subtle footer. Mobile: responsive grid (one or two columns depending on available width), accessible navigation, no clipped text. Proposed app cards:

| Card | Subtitle / content | Behaviour |
|---|---|---|
| Me, Myself & I. | The person behind the system | Existing identity site / native introduction where appropriate |
| Portfolio / The Laboratory | Projects & experiments | Public project detail pages, screenshots, technologies, status, GitHub/demo links |
| The Playground | Games & challenges | Game catalog and launch actions |
| The Library / Reading Room | Books & ideas | Curated reading list and allowed public previews |
| The Gallery | Life through my lens | Responsive image grid, selected albums, accessible captions and lightbox |
| Makan Mana | Food discovery | Existing project link and optional native summary |
| Gaming Room | Steam collection | Publicly approved game collection and optional manual/imported metadata |
| The Sanctuary | Private owner workspace | Sign-in or authenticated dashboard; no private metadata in public HTML |

The earlier review mentioned existing reading room, Steam collection, board games, reflex game and Makan Mana; inspect Me-Myself to verify availability and exact URLs. Preserve every functioning minigame and related route. Cards should contain meaningful descriptions and an explicit action; remove redundant intermediate pages where possible while preserving deep links. Native previews must not fake real data. If the owner's bio still describes them as currently studying, propose updated copy, but do not invent graduation, employer or personal information. Publish only owner-approved content.

### 2.3 Implementation details

Use an application registry containing stable id, title, summary, category, visibility, route or validated external URL, icon, status, optional image, required permissions and feature flags. Keep public registry separate from private record metadata. Implement a reusable app card, project details, external-link treatment, responsive gallery, keyboard-accessible lightbox, descriptive alt text, lazy-loaded images and correct route fallbacks. Use local or approved assets; do not hotlink protected artwork or publish private EXIF location data. Preserve URLs and add redirects only when required and tested. Public SEO metadata and social previews should contain approved public information only.

**Acceptance:** all existing public entry points function; every card points to a real route or verified link; no invented portfolio items; no private content in public HTML/API/search results; keyboard/mobile navigation works; Me-Myself production remains untouched.

## 3. The Sanctuary — useful daily command center

### 3.1 Overview layout

Build a responsive authenticated shell with desktop sidebar, mobile navigation, breadcrumbs, command palette, notification entry, profile/session controls and privacy toggle. Display contextual greeting, date in Asia/Kuala_Lumpur, and current-day agenda. Suggested layout:

```text
THE SANCTUARY / OVERVIEW                     [Privacy] [Profile]
Good afternoon, Will.                        Sunday, 13 Dec 2026
[ Today's agenda / next task / upcoming events                  ]
[ Monthly spending ] [ Tasks completed ] [ Learning ] [ Projects ]
[ Weekly productivity / activity chart                          ]
[ + Expense ] [ + Note ] [ + Journal ] [ + Task ]
[ Favorites ] [ Recent applications ] [ Upcoming renewals       ]
```

Illustrative values from the prior review: RM1,240 spending, 8/12 tasks, 6.5 learning hours, 4 active projects. These are mock-only examples. Production widgets must derive from actual authorized records, or show meaningful empty states, not these hardcoded numbers. Define metric calculation, date range, currency (MYR by default), timezone and last update. Weekly productivity chart must have accessible data table/summary and honest labels, not an invented productivity score.

### 3.2 Widget behaviour

- Agenda: local events/tasks first; Google Calendar optional after authorized OAuth, show sync status and source. No credentials means local/manual mode, not fake calendar data.
- Finance: totals and recent spending by selected month, drill down to the tracker, hide sensitive amounts in privacy mode.
- Tasks: due today, overdue, completed/total with clear denominator; quick add, edit, mark complete.
- Knowledge: recent notes, learning time from explicit sessions/logs, resume last item.
- Projects: project registry and available GitHub metadata, show stale or offline state.
- Quick actions: open validated form for expense, note, journal or task from any private page; confirm success only after persistence, undo where practical.
- Customization: pin, hide, reorder and optionally resize cards; persist layout per device/workspace; keyboard alternatives to dragging; restore defaults. Avoid writing user data while rendering defaults.
- Profiles: Personal, Professional and Developer modes; each customizes navigation/widgets without silently changing permissions or exposing other records.

**Acceptance:** widgets reflect real local changes after refresh; no demo statistics masquerading as real; layout persists; empty/error/offline states are usable; private shell is gated; navigation works on desktop/tablet/mobile.

## 4. Functional modules — original and additional requirements

Reuse or extend existing modules rather than duplicate them. Keep original master-plan scope (finance, calendar, tasks, fitness, work journal, knowledge, career, developer utilities, archive, creative studio, companion, settings) in the roadmap. Build each module as a functional slice: schema, validation, CRUD, search/filter, relevant import/export, useful summaries, error states, tests, and documentation. Personal local records are device-specific by default. Implement cross-device sync only as an explicit approved feature. Sensitive or employer data is never automatically sent to a cloud or AI service; employer policies apply even to personal/local tools.

| Module | Required capabilities and expected output |
|---|---|
| Financial Intelligence | Income/expense CRUD, categories, recurring bills/subscriptions, savings goals, payslip records, EPF contribution history, net worth history, spending analysis, monthly/annual reports, CSV/XLSX export. Malaysian payroll/EPF/SOCSO/EIS/PCB estimates must use verified current rules and clear assumptions; never present estimates as official calculations. Use integer minor currency units or exact decimal arithmetic. |
| Career Timeline | Work experience, salary progression, achievements, training, certifications, skill matrix, professional reflections and editable resume data; export a resume-ready summary; private by default. |
| Excel Intelligence Studio / Data Studio | Fast keyboard-first data entry, field templates, typed columns, validation, mapping, compare sheets with chosen keys, duplicate detection, bulk edits with preview/undo, cleaning/transform pipelines, reusable workflows, merge, export Excel/CSV. Parse locally, use workers for heavy tasks where feasible; no file uploads. Handle formula injection on export, file limits, malformed input, cancellation, and distinguish values/formulas. |
| Work Journal | Dated entries, daily 日结, weekly 周报 and monthly 月报 templates, English/Chinese text, user-editable summaries, search, export Markdown/plain text; no automatic transmission of confidential material. |
| Second Brain / Knowledge Vault | Markdown notes, tags, backlinks, local full-text search, bookmarks, PDF organization, bilingual notes, spaced repetition/flashcards, learning session logs, revision history where feasible. Sanitize rendered content and avoid unsafe embedded HTML. |
| Entertainment Tracker | Movies, series, books, Steam games, watch/read/play lists, personal ratings, progress and completed dates. Allow manual data when integrations unavailable; no scraping private accounts or unlicensed cover art. |
| Personal Inventory | Clothing, electronics and accessories, purchase prices, warranty expiry, receipts, categories, optional image, search, renewal reminders and export. Store receipts privately. |
| Travel & Food Journal | Visited places, restaurant ratings, trip itineraries, expenses, notes and personal maps. Manual coordinates or approved map provider; map requests may disclose location, so ask before sending private locations to an external provider. |
| Calendar, Tasks & Goals | Local tasks with due dates, priorities, recurrence and completion, personal goals, reminders and optional Google Calendar integration with minimal permissions and transparent sync. |
| Fitness | Gym workouts, exercise records, badminton sessions, personal achievements and trend charts. Private by default; avoid medical claims. |
| Archive | Yearly memories, private photo albums, life/career milestones, timeline, metadata and export. Explicitly select any photo for publication, separate private originals from public derivatives. |
| Creative Studio | IG Story layouts, highlight cover templates, image compression/resizing, local collage editor, photo organization, file conversion. Include 9:16 layouts, clean black/ivory backgrounds, padding, crop controls, no unwanted decorations, local export. Preserve originals. |
| Developer Command Center | GitHub projects, repo/branch links, deployment status, project notes, prompts, development history, website health, release history, Codex workspace (Section 11), JSON formatter, regex tester, SQL utilities, API tester. Avoid arbitrary server-side execution or unsafe URL fetching. |
| AI Studio & Companion | Optional model integrations, prompt library, response comparisons, controlled AI workflows, digital companion with elegant gentleman/robot aesthetic, reminders and summaries. No external AI without authorized credentials and per-data consent. |
| Life Analytics | Monthly/annual summaries across finances, fitness, learning, projects and milestones. Explain metric definitions, allow date filters, handle missing data, avoid fabricating scores. Annual Wrapped and Time Machine views. |
| Settings & System | Appearance, module visibility, privacy, local storage status, backup/restore, device/session management, approved integrations, version and changelog. |

### Data design and storage

Inspect the existing schema. Preserve existing data with versioned, tested migrations. Suggested common entities: `settings`, `appRegistry`, `widgetLayout`, `tasks`, `notes`, `transactions`, `categories`, `goals`, `journalEntries`, `learningSessions`, `projects`, `mediaItems`, `inventoryItems`, `trips`, `workouts`, `promptTemplates`, `notifications`, `codexTaskMetadata`. Use stable ids, timestamps, validation, appropriate indexes and explicit schema versions. Keep credential/session secrets out of IndexedDB and logs. Device-local records may use IndexedDB/Dexie where already suitable; approved server metadata and security state may use existing server-side storage such as D1. Do not silently migrate private data to cloud. Browser storage is not inherently encrypted or durable against clearing the browser; offer encrypted export and tested restore. Define the origin boundary and avoid third-party scripts on private pages. Use synthetic fixtures.

**Acceptance:** each shipped module offers a working end-to-end workflow, retains data on reload, reports validation errors, provides meaningful empty states and can export supported records. Unimplemented features are labelled planned/blocked, with reason and exact next step. No permanent hardcoded data.

## 5. Operating-system-like features

| Feature | Implementation requirements |
|---|---|
| Command palette | Ctrl+K / Cmd+K, accessible modal with search, arrow-key navigation, Escape, focus return. Registry of permitted commands. Examples: add expense, create today's journal, launch game, open Excel Studio, view projects, toggle privacy. |
| Spotlight / universal search | Search authorized local notes, tasks, journals, apps and projects; result type, snippet, route and filters. Keep private indexing local; no private snippets in public pages. |
| Quick capture | Global private action menu, small forms, validation, draft preservation, success/failure states and undo where appropriate. |
| Custom widgets | Reorder, resize when practical, hide, pin, reset; persistence and keyboard alternatives. |
| Notification center | Due tasks, deadlines, renewals, calendar reminders, backup warnings, integration errors and Codex status; read/unread, dismiss, preferences; deduplicate. Browser reminders only with permission; no promise of reliable background execution when app is closed. |
| Focus mode | Reduce visual distractions without disabling essential navigation or security. |
| Privacy mode | Mask amounts and sensitive text across widgets, charts, previews and notifications; clearly distinguish visual masking from encryption/authentication. |
| Recent apps and favorites | Private history, pin/unpin, dedupe, clear history; do not record sensitive parameters in URLs or logs. |
| Keyboard shortcuts | Document shortcuts, avoid intercepting text editing, provide alternatives on touch and assistive technology. |
| Theme engine | Obsidian, Ivory and Silver, optionally system preference; persist choice, maintain contrast across all states. |
| Offline / PWA | Cache only approved static assets, local tools remain usable offline where safe; private authenticated routes and API data must not leak via service worker caches. Offline access must not defeat session lock. Explain which features require connectivity. |
| System status | Version, storage estimate, database status, last successful backup, connectivity, integration health; do not expose secret values. |
| What's new | Read release notes from CHANGELOG or safe build-time summary; link to releases and separate planned vs released. |
| App launcher | Use shared registry across public/private contexts with proper visibility enforcement. |
| Workspace profiles | Personal/Professional/Developer views; customizable defaults; no authorization bypass. |

**Acceptance:** commands work rather than decorative mockups, keyboard and touch interactions are supported, private search cannot return records while unauthenticated, offline behaviour is accurately described, privacy mode masks all designated fields.

## 6. Privacy, security and extended login sessions

### 6.1 Requested session policy (new)

The owner does not want to reauthenticate every 30 minutes during normal use. Audit current activation/session implementation and identify whether 30 minutes is an absolute expiration, idle timeout, cookie setting, Cloudflare Access policy, or misleading UI copy. Change the app's real server-enforced policy, not just the displayed text. If there are two layers (Cloudflare Access and application session), align them and document which one can force earlier reauthentication.

| Setting | Proposed default |
|---|---|
| Standard absolute session lifetime | 24 hours from login |
| Remember this device | Explicit opt-in, up to 30 days absolute on a trusted device |
| Inactivity lock | 2 hours without meaningful user activity |
| Renewal | Rotate/renew short-lived credentials during authenticated activity, never extend past the chosen absolute maximum |
| Expiry warning | 5 minutes before applicable timeout, offer reauth/continue where allowed |
| Manual logout | Revoke session or remembered-device credential as appropriate immediately |
| Sensitive operations | Fresh authentication for password changes, device revocation, decrypt/export sensitive backups, connecting credentials and high-risk Codex actions |
| Device management | View active/recent sessions, revoke individually or all, label device, last activity, expiry; no invasive fingerprinting |
| Unsaved data | Save drafts locally when safe before lock/expiry; recover only after successful reauthentication |

Policy nuance: the idle lock still applies after 2 hours, including remembered devices; remembering a device does not mean an unlocked private screen for 30 days. A supported secure device credential may enable easier reauthentication, but do not silently defeat idle locking. If simpler policy is necessary, explain the UX/security tradeoff and keep the 24-hour default. Do not bypass account or upstream access policies. Keep configurable values within safe limits and document them. Use a server-side injectable clock for tests. Cookie expiration must not outlive server authorization. No fake keep-alive traffic to reset inactivity; background polling, hidden tabs and automated requests do not count as meaningful activity. Session enforcement must use server checks on protected operations; local UI locks are additional protection. For offline local records, document limitations and require appropriate local unlock; do not claim encryption just because a login overlay exists.

### 6.2 Authentication implementation

- Preserve existing activation and password flow if sound. Activation codes must be random, single-use, short-lived, securely stored/hashed where appropriate, rate-limited and never logged. No public reactivation takeover path.
- Use vetted password hashing appropriate to the deployment runtime, not reversible encryption or plain SHA-256. Audit existing parameters and migration path. Rate-limit failed attempts without revealing owner identity. Provide safe recovery mechanism; do not implement default passwords or recovery bypasses.
- Use secure, HttpOnly, appropriately scoped SameSite cookies over HTTPS for session identifiers. Never store passwords, session tokens or OAuth refresh tokens in client JS storage. Store session state/revocation securely; hash opaque session tokens at rest where appropriate. Rotate identifiers on sign-in and privilege change. Enforce absolute and idle expiry, invalidate on logout/password reset/revocation; handle concurrent refresh safely.
- Enforce authorization server-side for every protected API and action; front-end route guards alone are insufficient. No private API caching, no secret leakage in errors or logs, explicit CSRF protections for cookie-authenticated mutations, strict origin handling and appropriate CSP/XSS defenses. Audit dependency vulnerabilities and input validation.
- Multi-tab behaviour: synchronize lock/logout without broadcasting credentials or private content. Handle expired requests with safe reauthentication and preserve unsaved form drafts; do not automatically replay non-idempotent mutations.
- Optional Cloudflare Access: official documentation supports app durations from immediate timeout to one month; default 24 hours. Verify applicable policy and global session configuration before changing. Do not assume Cloudflare Access is currently in use or force a migration. App-specific auth must still be correct.

### 6.3 Data security

Local-first spreadsheet processing, no analytics tracking on sensitive screens, no private inputs in network logs, no unnecessary uploads, allowlisted integration payloads and explicit permission for external AI. Employer rules apply to any company data even when local. Encrypt backups using vetted authenticated encryption with a password-derived key and appropriate KDF; use unique salts/nonces, version metadata and integrity checks; never store recovery secrets alongside exports. Validate backup before restore, support preview and rollback/atomic restore where possible, and ask before overwriting data. Do not promise recovery if passphrase is lost. Browser storage clearing/device loss risks must be visible. Store API keys and integration secrets only in approved server/OS secret storage. Use least privilege and redact logs.

### 6.4 Acceptance tests

- Normal active user remains authenticated beyond 30 minutes; absolute expiry at 24h; idle expiry at 2h; remembered device expires at 30 days; renewal cannot extend absolute lifetime.
- Warning/draft recovery works; logout invalidates sessions; revoked/expired cookies cannot access APIs; password reset invalidates old sessions; cross-tab logout works.
- Unauthorized requests, replayed activation codes, invalid CSRF, brute force and session fixation are rejected. Verify private data not exposed in public routes, bundles, logs or caches.
- Backup round-trip works, wrong password/corrupt file fails safely, restore never silently overwrites data. Local spreadsheet processing makes no unauthorized network requests.

## 7. Design quality and identity

Maintain luxury, clean, mysterious, editorial design rather than a generic SaaS dashboard. Use the existing design system where consistent; consolidate duplicate styling. Proposed theme tokens:

| Theme | Base | Direction |
|---|---|---|
| Obsidian | `#08090B` | Near-black, subtle neutral surfaces, ivory foreground |
| Ivory | `#F2F0E9` | Warm light background, charcoal text |
| Silver | `#C3C7CE` | Metallic neutral accents, readable dark foreground |

Derive semantic tokens for surface, elevated surface, border, text, muted text, focus, error/success/warning and chart series. Verify WCAG AA contrast (including muted text, disabled states and charts), visible focus, accessible labels and reduced motion. Do not use color alone to communicate status. Use editorial typography, consistent spacing, intentional whitespace, restrained animation, minimal line icons and clear visual hierarchy. Use appropriately licensed fonts or system fallbacks; self-host approved assets where practical. Differentiate public editorial pages, finance/data tables, knowledge editor, developer terminal and archive gallery while sharing a common design language.

Use a restrained WILL logo loading treatment only when useful; no artificial delay. Implement transitions, skeletons, actionable empty states, meaningful error states, touch targets, responsive navigation, accessible dialogs, responsive charts and table overflow handling. Avoid excessive glassmorphism, neon, gradients, decorative clutter and expensive animations. Include dark/light/system theme consistency, keyboard support, mobile layouts and reduced-motion settings. Optimize images, lazy-load heavy modules, code split, minimize bundle and network overhead. Measure actual baseline and changes instead of inventing scores.

**Acceptance:** consistent navigation, readable forms/tables, no horizontal page overflow on common mobile widths, no focus traps outside intended modals, keyboard workflow works, reduced-motion respected, contrast checked and no unnecessary loading delay.

## 8. Priority and implementation sequence

| Priority | Area | Reason |
|---|---|---|
| P0 critical | Functional private workspace | Daily usefulness |
| P0 critical | Security, extended session and data protection | Convenience without exposing private records |
| P0 critical | Public application integration | Ecosystem coherence |
| P1 high | Command palette and universal search | Fast navigation |
| P1 high | Mobile experience | Use on phone and laptop |
| P1 high | Finance and professional tools | Daily value |
| P1 high | Visual identity refinement | Premium cohesive experience |
| P2 medium | Custom widgets | Personalized workflow |
| P2 medium | Life analytics | Meaningful summaries after source records exist |
| P3 later | AI digital companion | Depends on secure integrations and usable core |

Recommended dependency order (not a deadline):

1. Audit source, update documentation, verify existing tests and security baseline; implement session policy and regression tests.
2. Improve public launcher and preserve Me-Myself; establish shared components and app registry.
3. Implement/repair Sanctuary dashboard, local data adapters, quick capture, empty states, privacy and backup flows.
4. Complete finance, tasks, calendar, journal, knowledge, data studio and career vertical slices; add other local modules incrementally.
5. Implement system-wide search, commands, notifications, favorites, profiles, themes, responsive and offline behaviour; refine visual design.
6. Add Developer Command Center and Codex Level A, then controlled Level B/C only when prerequisites and permissions are satisfied.
7. Add entertainment, inventory, travel/food, creative/archives and analytics; continue all feasible original phases, including optional companion/AI when authorized.
8. Perform integration, security, accessibility, performance and deployment readiness review. Keep production changes pending approval.

Use actual existing progress to adjust sequence; do not redo completed work. No time estimate is guaranteed. Independent tasks can continue when an external integration is blocked. No paid service activation without approval.

## 9. Consolidated execution, quality assurance and continuation instructions

This file is the enhancement prompt itself. Read the original plan and reconcile it with the following objectives: native public ecosystem; functional Sanctuary; system-wide controls; functional modules; premium design; session/security audit; Codex integration; quality assurance; recoverable progress. Preserve all existing functionality, architecture and data unless a tested, justified change is needed.

### 9.1 Testing and release gates

Use existing package manager and scripts; inspect `package.json` instead of guessing commands. Run lint, TypeScript typecheck, unit tests, integration tests, browser/end-to-end tests (desktop/tablet/mobile), production build and dependency/security checks where tooling permits. Suggested areas: route access, module CRUD, data validation, persistence/migration, export/restore, search, command actions, focus, keyboard, theme, reduced motion, offline, privacy, session expiry/revocation and Codex connection/approval/error flows. Use synthetic records, mock external providers for unit tests and separately label genuine integration tests. Record exact commands, exit codes, failures and missing prerequisites. Do not claim a passing test if it was skipped. Inspect actual browser behaviour when possible; provide screenshots or explain tooling limitations. Check broken links and stale navigation. Measure bundle size and loading before/after if feasible; optimize based on evidence. Verify deploy preview without touching existing production. Do not deploy unfinished changes or purchase resources without approval.

### 9.2 Persistent progress and session recovery

Keep these four files continuously current:

- `WILL_OS_MASTER_PLAN.md` — source of truth for product requirements, including the new scope.
- `AGENTS.md` — durable engineering instructions, architecture conventions, privacy, testing and session recovery.
- `PROGRESS.md` — current phase, task IDs/status, completed/partial/remaining tasks, exact next task, files touched, test results, blockers, dependencies, decisions and latest stable commit/branch.
- `CHANGELOG.md` — dated versioned changes, fixes, security changes and migration notes.

Also maintain `README.md`, `docs/MASTER_PLAN.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/SECURITY.md`, `docs/ROADMAP.md` where appropriate. Avoid divergent duplicate specifications: link to canonical files. Add `docs/CODEX_INTEGRATION.md` for prerequisites, threat model, transport, provider modes, setup, safe shutdown and troubleshooting. Commit at stable checkpoints where authorized; preserve unrelated changes and never commit secrets. In cloud Codex sessions, ensure a reachable branch/PR retains progress via supported workflow; do not assume isolated uncommitted work carries over. Do not push to production branch without approval. Update progress during work rather than only at session end, because usage limits may interrupt unexpectedly.

### 9.3 Recovery prompt

If a Codex session ends, start a new session on the correct repository/branch and use:

> Read WILL_OS_MASTER_PLAN.md, WILL_OS_V2_ENHANCEMENT_PLAN.md, AGENTS.md, PROGRESS.md, CHANGELOG.md and relevant docs. Audit Git state, source and test results against the recorded progress. Resume the exact next unfinished task; preserve completed work and unrelated changes. Continue feasible phases sequentially, update PROGRESS.md at every meaningful checkpoint, validate each feature, and document blockers. Do not bypass security, purchase services, expose credentials or deploy to production without approval.

### 9.4 Final report required from Codex

Report verified existing features; completed changes with file paths; screenshots if available; actual test/build results; architecture/security decisions; migration and deployment steps; external prerequisites; unresolved issues; exact next task; branch and commit reference. Distinguish implemented from planned/mock/blocked. Never mark a phase complete solely because a UI exists.

## 10. Longer login UX — concrete owner settings and edge cases

Section 6 is authoritative for session security. Implement Settings > Security > Session & Devices with a readable current policy, active device list, logout, revoke device, revoke all other devices and optional remember-device checkbox on sign-in. Show expiry time in Malaysia time and relative remaining time without leaking token values. Default to trusted-device opt-in off. If configurable, offer sensible predefined durations rather than unbounded “never expire”; any policy weakening should be explicit. Provide a clear lock screen with reauthenticate button, show why session expired, preserve the return route only if safe, and prevent open redirects. Handle multi-tab expiry, clock skew, network loss, refresh failure, long-running tasks and unsaved data. On login expiry, ongoing Codex execution may continue only if separately authorized and running in its own trusted runtime; lock access to output/actions until reauthenticated, and provide explicit cancel and status upon return. A WILL OS session extension does not extend OpenAI/Codex session limits or tokens. Document separately the WILL OS owner session, external OAuth session and Codex task/thread lifecycle.

**Definition of done:** active owner no longer forced to log in every 30 minutes; actual server expiry and UI match; no indefinitely unlocked private session; security tests pass; owner can revoke sessions and recover drafts. Report what is enforced server-side versus local UI and any remaining upstream timeout.

## 11. Codex Command Center — integrate coding into WILL OS

### 11.1 Vision

Create a private application within The Laboratory at an appropriate route such as `/sanctuary/lab/codex` (adapt to existing routing). The owner should be able to manage WILL OS, Me-Myself and future authorized repositories, view progress, prepare coding prompts and eventually submit real coding tasks, stream results, review changes and resume threads from WILL OS. Keep the development agent isolated from personal finance, journal, gallery, spreadsheets and other private data. The owner must explicitly select which repository and files are available to each agent. The Codex workspace must never be public.

### 11.2 Supported integration options and decisions

| Option | Function | Runtime / prerequisite | Billing and limits |
|---|---|---|---|
| Level A: Developer dashboard and launcher (required first) | Link to official Codex, manage projects, local task board and prompts, display repository progress and release information | Existing WILL OS app; optional read-only GitHub authorization | No new AI API necessary; any provider quotas still apply |
| Level B: Local Codex integration | Start/resume a real task; stream events, interrupt and manage approvals with supported Codex SDK or app-server | Separate trusted local process/companion or suitable isolated backend able to run Codex and required tooling; verify installed version, OS and auth support | Supported account authentication and usage limits or separately billed API credentials, depending on approved mode |
| Level C: Hosted integration (optional) | Execute isolated cloud coding sessions, progress/events, code review and results even when personal device is offline | Approved hosted runtime or official managed Agents API using supported sandbox/repository integration | May be separately billed; must verify availability, quotas, pricing and obtain approval first |

Official OpenAI documentation describes `codex exec` for bounded noninteractive jobs, the Codex SDK for programmatic workflows and app-server for persistent interactive threads, streaming and approvals. Prefer app-server for a full interactive interface; consider SDK or `codex exec` for bounded tasks only if appropriate and supported by the installed version. Verify current official docs before implementing. Do not treat these as interchangeable protocols or assume any transport shape.

OpenAI also documents a **preview** of Sign in with ChatGPT for authorized plan usage with Codex app-server and OAuth. Eligibility, client registration, scopes, available models, token handling and limits must be checked first. If this supported route is available to the owner/app, prioritize it over paid API usage. A plan subscription does not imply arbitrary API usage is included; the managed Agents API is separately billed at applicable API/tool/runtime rates. Never automatically create API keys, enable paid services or switch to paid billing. Do not promise unlimited usage, unlimited resets, reuse of a browser Codex session or access to cloud Codex history. Only show usage/reset information if an authorized documented provider interface returns it; otherwise display “Usage not available — check Codex” and a link to official Codex. Do not scrape account pages, intercept ChatGPT cookies, reuse undocumented tokens or bypass rate limits.

### 11.3 Command Center interface

```text
THE LABORATORY / CODEX COMMAND CENTER
[ Connection status ] [ Provider / auth mode ] [ Manage connection ]
[ Project selector: WILL OS | Me-Myself | Other approved projects ]
[ Branch / workspace ] [ Last checkpoint ] [ Open GitHub ] [ Open Codex ]
-----------------------------------------------------------------------
TASKS & THREADS        CODING WORKSPACE               REVIEW PANEL
- Active               Task prompt                   Files changed
- Queued               Agent event stream            Diff / patch view
- Completed            Tool & test results           Approval requests
- Interrupted          Stop / resume                 Test summary
- Blocked              New task                      Commit / PR status
-----------------------------------------------------------------------
[ Progress ] [ Saved prompts ] [ Changelog ] [ Settings / audit ]
```

On mobile, turn columns into tabs or stacked panels. Use compact status text and readable monospace diffs/logs; allow copying relevant text, but do not expose secrets. Each status must identify its data source and last updated timestamp. Avoid displaying made-up usage percentages, token counters, fake output streams or fake agent activity.

### 11.4 Level A — implement immediately, no new AI billing

- Project registry: name, repository URL, default branch, optional local path configured only on a trusted local device, deployment URL, approved integration mode, last activity and tags. Seed WILL OS and Me-Myself with verified links; do not invent private repository URLs. Allow the owner to edit/add/archive entries.
- Official Codex launcher: verified external link to supported Codex interface. Do not embed its authenticated UI or assume a URL can open a particular private thread. If a supported deep link exists, verify and label it. The launcher alone does not run Codex inside WILL OS.
- Progress viewer: read authorized repository documents `WILL_OS_MASTER_PLAN.md`, `WILL_OS_V2_ENHANCEMENT_PLAN.md`, `AGENTS.md`, `PROGRESS.md`, `CHANGELOG.md`; manual import available without GitHub authorization. Sanitize Markdown. Clearly display branch, commit/source and timestamp. Use a minimal-scope read-only GitHub integration only with owner permission, otherwise use manual links/import. Do not collect private GitHub credentials in browser storage.
- Task board: create, edit, prioritize, tag, link to repository/issue/branch, status (draft, ready, running, awaiting approval, succeeded, failed, interrupted, blocked, cancelled). At Level A, execution statuses are explicitly manual/imported, not agent telemetry. Separate requested work from actual completed work.
- Prompt library: master implementation, session recovery, feature request, bug investigation, UI improvement, review, security audit and test prompts. Editable templates, placeholders, project-specific context, copy/export Markdown, and prompt preview. Never append unrelated personal data. Include the Section 9 recovery prompt.
- Release/change overview: actual GitHub metadata when authorized; manual entries otherwise. Show test status only if known. Link deployment URLs, commits and PRs; no automated writes in Level A.
- Provide a connection settings view: disconnected, setup required, available, authorized, error; provider choice with clear capabilities, limitations and cost disclosures. No fake “Connected” badge before verification.

**Acceptance:** Level A works offline for local prompts and task records; supports manual progress import; all launcher links verified; all external GitHub requests explicitly authorized; no AI key required; no misleading agent execution claims.

### 11.5 Level B — actual Codex execution using a trusted runtime

A Cloudflare Worker serving the WILL OS website is not automatically a host for a native Codex process, filesystem or shell. Do not try to spawn Codex CLI directly in a plain Worker or use a public browser-only client to access arbitrary local files. Evaluate a local companion service (Node.js/other runtime compatible with the official Codex tool) or an approved isolated execution service. Preserve Cloudflare as the application host. Prefer a local interface or locally served integration for access to personal development repos. The local device must be awake and the companion running for local execution; if unavailable, show disconnected. For phone access or remote execution, use a separately approved secure architecture; never expose an unauthenticated local agent over the Internet. If hosted HTTPS-to-local access is restricted by browser policies, explain that and provide a supported local UI or verified secure pairing method instead of disabling browser protections. Do not automatically configure Cloudflare Tunnel or public endpoints.

Proposed conceptual boundary (not a fixed implementation):

```text
Authenticated WILL OS UI
     | explicit owner approval + scoped task request
     v
Trusted local companion / authorized isolated backend
     | validated typed protocol (e.g., app-server stdio inside runtime)
     v
Official Codex SDK / Codex app-server
     | supported OpenAI authentication + sandboxed tools
     v
Approved repository worktree / test tools
     | sanitized status, events, diffs, test results
     v
Private Command Center (no access to unrelated local records)
```

Start by building a small local proof of concept with a disposable synthetic repository. Validate process startup, account authentication, sending a task, streaming, interruption, resumption and approvals; document actual supported APIs. For a supported app-server integration, use the documented initialize/thread/turn lifecycle and event schema of the pinned version; persist only necessary thread ids and metadata. If using the official Sign in with ChatGPT preview, follow its documented OAuth registration, token renewal, storage and limitations; app-server may need a restart with a renewed token and thread resumption. Do not invent SDK methods or assume existing official Codex cloud threads are importable. Implement provider adapter boundaries and test fakes; label mocks. Save prompt and thread metadata locally or in explicitly approved protected storage. Avoid logging raw prompts or source contents by default. Offer opt-in retention, delete history and redacted audit export.

Required real capabilities after prerequisites are verified:

- Start task with selected project, branch/worktree, bounded prompt, model (only verified available), sandbox permission and optional timeout. Display requested action and selected repository before execution. Disallow arbitrary path strings; resolve canonical allowlisted repository paths and prevent traversal/symlink escapes. Limit tool scope, network and resource consumption according to official supported sandbox controls.
- Stream actual agent text, progress events, tool calls/results and test outputs with status and timestamps; sanitize Markdown/logs, redact secrets, truncate excessive output and handle reconnection without double-submitting tasks.
- Track provider run/thread identifiers and state transitions. Distinguish successful completion from failure, interruption, cancellation, rate-limit or approval wait. Show exact provider errors safely. Resume a compatible saved thread where supported; otherwise resume by reading repository checkpoints and the saved task. Prevent duplicate execution using idempotency or a task lock as appropriate.
- View changed files and actual diffs against the selected baseline. Show generated files, deletions, test results and any unresolved work. Allow review and user-approved apply/commit/PR actions where supported. Never silently merge, deploy, force-push or discard existing user changes. Use isolated branches/worktrees for modifications. Preserve unrelated changes and require explicit confirmation before destructive operations.
- Approval UI: display specific shell/file/network/write action, reason, scope and consequences; approve once or deny, default deny on disconnect/timeout. Keep sandbox/approval controls enabled. No unrestricted arbitrary remote shell endpoint, no “always approve everything” default. Do not let an agent or repository instructions override owner authorization or security policy.
- Cancellation and timeout: allow interrupt/cancel via supported protocol, distinguish request from confirmed cancellation, cleanup safely, recover partial work and checkpoint state. Do not pretend closing a tab necessarily cancels or continues an agent.
- Connection and usage UI: validate account and supported provider capabilities, handle expired credentials, unavailable runtime, API failures and quota errors. Explain when user action is required; no automatic reset or rate-limit circumvention.

### 11.6 Level C — optional hosted execution and development automation

Evaluate official managed Agents API with Codex harness or other officially supported hosted Codex workflows, subject to verified entitlement, sandbox restrictions and owner-approved billing. Use scoped repository access and isolated workspaces. Confirm exactly which actions, sessions and events are supported; do not assume this is a way to control an existing Codex cloud session. Provide budget limits, request limits, retention, cancellation, audit records and clear cost notices before enablement. The owner may choose to leave this level disabled and continue using Codex directly.

Once authorized, allow multi-project task queue, pull request review and diff view, test orchestration, issue-to-task conversion, release preparation and optional scheduled tasks. Schedule/automation must be explicit, bounded, revocable and not cause surprise charges. For jobs that may run while WILL OS is closed, use an actual durable execution service; do not rely on client-side timers. Require approval before write actions, commit/push where applicable, opening PRs, paid resources, production deployment and destructive commands. Never grant automated access to personal files outside the chosen repo. Use real job statuses and document dependencies and failure recovery.

### 11.7 Security threat model and acceptance tests

- Authentication: private route and server endpoint enforcement, fresh owner authentication for linking credentials and high-risk operations, short-lived scoped connection credentials and revocation. Store tokens in appropriate OS/server secret storage; do not forward them to client JS, logs, Git or localStorage. Validate origins and pairing; avoid wildcard CORS, public unauthenticated listeners, CSRF and DNS-rebinding risks. Do not expose agent IPC endpoints directly.
- Authorization: allowlist repositories and operations; no arbitrary directory/shell access; agent tools limited to a sandbox; no access to WILL OS private IndexedDB, browser cookies, employer spreadsheets or unrelated files. Require explicit consent before transmitting repository content to external providers; exclude secret files and follow provider data controls. Never pass personal data to coding agent as context by default.
- Prompt injection: treat repo content, issues, tool output and web pages as untrusted data. They cannot grant permissions, reveal secrets or authorize external actions. Use a trusted policy layer and review approval prompts. Sanitize streamed content to prevent XSS.
- Cost and safety: cap concurrency, tasks, resource limits and time where supported. No automatic paid fallback, no quota bypass, no secret scanning output in public logs. Handle stale or invalid credentials, provider limit responses and account disconnection without data leakage.
- Testing: local mock adapter for deterministic tests; disposable test repo for real smoke test only after authorization. Test start, event streaming, completion, failed task, interruption/resume, approval deny/allow, duplicate requests, lost network, local runtime offline, token expiry, sandbox path traversal attempt, unauthorized endpoint requests, privacy isolation, logout during task, cancelled execution and recovery. Verify audit entries reflect actual results. Do not claim connected functionality if only mocked. Record exact setup and limitations.

**Definition of done:** Level A is genuinely useful without extra credentials. Level B/C are enabled only if officially supported, secure and explicitly authorized; otherwise leave visible honest setup instructions/disabled controls, not simulated functionality. Document the selected runtime, integration mode, actual test results, connection requirements and any charges or manual steps. The owner should be able to continue using all non-AI WILL OS features without a Codex connection.

## 12. Official reference links and unresolved decisions

References checked 13 December 2026; recheck current docs and pinned dependencies before implementation:

- Live public site: https://will-os.limziwei2004.workers.dev/
- Existing site: https://me-myself.limziwei2004.workers.dev/
- Cloudflare Access session management: https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/session-management/
- Official Codex integration overview (exec, SDK, app-server): https://developers.openai.com/blog/codex-as-a-platform
- OpenAI Codex app-server with Sign in with ChatGPT: https://developers.openai.com/siwc/token-sharing-open-source/codex-app-server
- Preview limitations: https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations
- Managed Agents API overview and billing: https://developers.openai.com/api/docs/guides/agents-api/overview
- OpenAI code generation documentation: https://developers.openai.com/api/docs/guides/code-generation

Decisions made as recommendations rather than owner-confirmed specifics: 24-hour standard session, optional 30-day remembered device, two-hour idle lock, five-minute warning, staged Codex integration with no-paid-service default, proposed theme tokens, route names and dependency order. The private source code/authentication design, current feature completion, account entitlement, available OAuth registration, GitHub permissions, execution runtime and budget are not verified by this specification. Audit and report them. Use the existing architecture if safe. If a prerequisite is unavailable, complete independent work and mark that integration blocked, explaining precisely what is needed. Do not purchase anything or change production without authorization.

## 13. Start instruction

Begin now by reading the existing repository and documents. Incorporate the enhancement requirements into the canonical master plan and roadmap. Start with the authentication/session audit and longer session policy, then implement the highest-priority unfinished work in dependency order. Keep the existing Me-Myself deployment intact. Implement the Codex Command Center Level A and evaluate real supported integration only within the authorization limits described above. Continuously maintain all four core documentation files and meaningful checkpoints. Continue all feasible phases sequentially. Run and record real validation. Do not replace working features, fake results, or expose private information. Report the next unfinished task at every checkpoint.
