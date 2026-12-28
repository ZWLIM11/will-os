# WILL OS — Master Product & Engineering Plan

## Private photo editing and iPhone installation

Allow direct editing of a selected private Archive or Gallery photo in Creative Studio, including the current image after a swipe. Keep edits transient until explicit export. Always create a separate private copy in the source library, preserve the original, and keep publication a separate decision. Confirm hosted uploads, protect against stale revisions and interrupted responses, and keep actions reachable in portrait, landscape and standalone display.

Support a Windows and iPhone owner without an Apple Developer Program membership. Preserve Safari installation and offer an optional downloadable, removable full-screen Web Clip for the protected WILL OS entry. Keep native experiments separate, with no automatic signing, enrollment, paid services or distribution. See docs/IPHONE_INSTALL.md and docs/GALLERY.md.

## Hosted device sync and navigation

The owner requested automatic sync between the Windows laptop and iPhone and collapsible navigation. Use opt-in encrypted record sync through the existing authenticated Worker with a separate pairing code, explicit conflict review and no paid resource activation. Preserve browser data and the independent backup flow. Scope and operating instructions are in docs/DEVICE_SYNC.md.

## V3.6 · Daily reliability and recovery

Follow docs/V36_SANCTUARY.md in order. Unify recurring task completion, make draft retention and dates predictable, distinguish readable backups from current content and prove recovery across a browser restart. Test isolated fixtures and preserve local formats, the public websites, all themes and manual approvals. Record physical recovery separately from automation.

## V3.5 · Can I get my work back?

Use docs/V35_SANCTUARY.md for sequential milestones A–D. Verify ordinary encrypted recovery, resolve interrupted operations without repeating them, guide receiver setup and measure bilingual first capture. Preserve existing formats, approvals, privacy, public identity, Me-Myself and the four themes. Keep physical acceptance and production decisions separate.

## V3.4 · Recovery and daily reliability

Follow docs/V34_RECOVERY.md for local milestones A through D, combining device-loss guidance with the V3.3 review findings. Keep the deployment, live vault, enrollment and sync on separate approval paths.

## V3.3 · The Sanctuary

Use `docs/plans/WILL_OS_V3_3_SANCTUARY.md` for the private Overview and recovery update. Milestone A preserves existing navigation, reader formats and approval boundaries. The owner extended the local scope to B (capture and editor safety), C (reviewed transfers and retry status), then D (independent synthetic recovery). Preserve current navigation defaults, storage policy, manual approvals and separate release gates. Follow `docs/RECOVERY.md` for evidence semantics and `PROGRESS.md` for the current checkpoint.

## V3.2 · daily reliability and device continuity

Follow docs/V32_REVIEW.md in milestones A through E. The owner requested all improvements in order. Preserve V3.1, its public boundary and the separate portfolio. Complete local work on synthetic data. Require separate approval for production, real factors, migration, provider access, paid services and automatic sync.

Read docs/V32_READINESS.md before device validation. Use npm run rehearsal:v32 for disposable synthetic data only. The vault prototype stays outside all app builds.

## V3.1 decisions · 15 December 2026

Windows laptop and phone first. Design for whole private workspace encryption and plan for later automatic sync. Use docs/V31_TRUST.md and disposable tests before considering a real change. Keep manual encrypted transfer and existing login until separate approval.


## V3 Continuity · 14 December 2026

The continuity plan in `docs/plans/WILL_OS_V3_CONTINUITY_PLAN.md` extends V2. Follow docs/V3_ROADMAP.md in order. Retain the newer Me-Myself release 2ef0ea2, including its simplified motion and local Ivory palette. Keep approval gates for production, private data, real providers, model turns and cost. The original six-phase fraction is historical.


> **System name:** WILL OS  
> **Display logo:** W I L L .  
> **Tagline:** My World. Redefined.  
> **Concept:** One platform. Your life, work, memories and creations.  
> **Established:** MMXXVI (2026)  
> **Document status:** Proposed specification, v1.0  
> **Audience:** Will (owner), Codex and future development contributors  
> **Authorized scope:** All six phases in sequence. See owner amendment.

---

## Owner amendment · 2026-12-13 · controlling instructions

1. Create and continuously maintain PROGRESS.md, AGENTS.md and CHANGELOG.md.
2. Keep WILL_OS_MASTER_PLAN.md updated with these requirements and mirror it in docs/MASTER_PLAN.md.
3. Complete all six phases sequentially, testing and validating each before continuing. Do not stop after Phase 1 or wait for approval between phases.
4. Record completed and unfinished tasks, results, blockers and the exact next action in PROGRESS.md.
5. Save meaningful Git commits at stable checkpoints.
6. Keep the repository self-contained for future Codex sessions.
7. Preserve all existing requirements, functionality, design specifications and security policies.
8. Continue from current progress without restarting or unnecessarily rebuilding completed work.
9. Request approval before destructive changes, paid services or production deployment.

This policy supersedes all conflicting development instructions below, including embedded prompts, sample AGENTS, initial scope and phase-stop rules. Separate external approvals still apply. Read PROGRESS.md before resuming.

## Connected site · 2026-12-13
The owner requested deployment of the existing local workspace and an improved public identity at one Cloudflare address. Use a discreet sign-in link and enforce owner authentication at the server on /app, private assets and APIs. The public site may link to the entrance. A hidden URL is never the access control. The connected option uses one-time owner enrollment and password sign-in. Keep the standalone Access deployment and local demo separate. Personal data synchronization, paid services and changes to Me-Myself remain outside this release.

## Table of contents

1. [Product vision and principles](#1-product-vision-and-principles)
2. [Branding and visual identity](#2-branding-and-visual-identity)
3. [Information architecture and navigation](#3-information-architecture-and-navigation)
4. [Dashboard and interaction design](#4-dashboard-and-interaction-design)
5. [Complete functional specification](#5-complete-functional-specification)
6. [Me-Myself integration](#6-me-myself-integration)
7. [Technical architecture and stack](#7-technical-architecture-and-stack)
8. [Repository structure and engineering conventions](#8-repository-structure-and-engineering-conventions)
9. [Data architecture, privacy and security](#9-data-architecture-privacy-and-security)
10. [Cross-cutting signature features](#10-cross-cutting-signature-features)
11. [Development roadmap and checklist](#11-development-roadmap-and-checklist)
12. [Testing and acceptance criteria](#12-testing-and-acceptance-criteria)
13. [Deployment, maintenance and operations](#13-deployment-maintenance-and-operations)
14. [Codex working instructions](#14-codex-working-instructions)
15. [Decisions, assumptions and open questions](#15-decisions-assumptions-and-open-questions)

---

## 1. Product vision and principles

WILL OS is a personal digital operating system accessible from a browser on desktop and mobile. It is not a literal operating system, a generic admin panel or a temporary portfolio project. It is a long-term ecosystem of independent, reusable personal applications that can evolve with Will's lifestyle, career, technical skills and interests.

The platform should become the central place to manage daily life, professional productivity, finances, knowledge, personal projects, creative work and memories. Existing and future websites should be launchable from one unified interface. Me-Myself is the first existing application, not something to discard or unnecessarily rewrite.

### 1.1 Objectives

- Deliver genuine personal utility, rather than features built only for demonstration.
- Provide a public identity and a separately protected private workspace.
- Preserve existing websites, especially Me-Myself and any minigames it contains.
- Support laptop and phone usage, with responsive and accessible interactions.
- Enable independent modules that can be added, updated, disabled or removed without destabilizing the entire platform.
- Prioritize local processing and user control of personal data.
- Provide a portfolio-quality example of front-end engineering, architecture, testing, data handling, security and deployment.
- Avoid overengineering the first version; build a dependable foundation first.

### 1.2 Product rules

1. Privacy by default; cloud services and external AI integrations are opt-in.
2. Public content must never expose private workspace records.
3. Reuse a common design system and application shell.
4. Maintain one source of truth for module navigation and registration.
5. Treat incomplete features honestly: label placeholders as planned, never imply that a feature works when it does not.
6. Favor reliable, usable workflows over decorative complexity.
7. Use mock or synthetic data during development and demonstrations.
8. Keep the existing Me-Myself production deployment independent until a migration has been audited, tested and explicitly approved.

## 2. Branding and visual identity

### 2.1 Naming system

| Area | Brand name | Purpose |
|---|---|---|
| Entire ecosystem | WILL OS | Central system |
| Wordmark | W I L L . | Minimal identity |
| Public identity | Me-Myself | Personal introduction and creative identity |
| Private workspace | The Sanctuary | Protected personal dashboard |
| Developer workspace | The Laboratory | Projects, experiments and tools |
| Knowledge management | The Vault | Notes and learning |
| Minigames | The Playground | Existing and new games |
| Personal memories | The Archive | Photos and milestones |
| Personal assistant | Companion | Optional digital character and assistance |

Alternative visual lockups: `WILL / OS — MY WORLD. REDEFINED.`, `W. — EST. MMXXVI`, `W I L L O S — THE DIGITAL SELF`. Use `W I L L .` as the preferred system wordmark. Keep alternatives secondary rather than mixing them on every screen.

### 2.2 Visual direction

Create a luxurious, clean, minimalist, editorial and slightly mysterious visual identity. The interface should feel like a private premium workspace, not a neon-heavy science-fiction dashboard. Use monochrome contrast, deliberate whitespace, subtle material depth and restrained motion. Avoid excessive gradients, unnecessary decoration, noisy backgrounds, overuse of glass effects, and distracting animations.

Proposed design tokens (starting values, adjustable after visual and accessibility review):

| Token | Dark theme | Light theme |
|---|---|---|
| Canvas | `#0A0B0D` | `#F0EFE9` |
| Surface | `#131418` | `#FFFFFF` |
| Elevated surface | `#17181C` | `#E9E8E3` |
| Primary text | `#F4F4F4` | `#161616` |
| Secondary text | `#A3A3A8` | `#575757` |
| Border | `#292A2E` | `#D4D2CC` |
| Metallic accent | `#B7B7BD` | `#555C65` |
| Focus indicator | `#C2D4F0` | `#244A7A` |

Use CSS variables and semantic tokens rather than hard-coding module-specific colors. Ensure contrast for text, controls, charts and focus states. Color must not be the sole status indicator. Use semantic status colors sparingly when genuinely needed.

- Typography: elegant editorial display face paired with a legible sans-serif UI font; monospace for code and numerical tools. Prefer system or properly licensed, self-hosted fonts; no compulsory third-party font requests on private pages.
- Spacing: consistent 4/8-point scale, generous layout spacing; compact density option for data tables.
- Shapes: restrained rounded corners; understated borders; minimal shadows.
- Icons: Lucide, consistent stroke and sizing; icon-only controls require accessible names.
- Charts: monochrome or restrained semantic palette, readable labels and accessible text summaries.
- Motion: subtle 150–250 ms transitions where appropriate; honor `prefers-reduced-motion` and avoid essential information depending on animation.
- Layout: responsive bento-style dashboard, sidebar navigation, consistent page headers, drawers or dialogs for focused tasks.
- Themes: dark by default as a proposed design choice; light and system modes optional, with persistence.

### 2.3 Responsive behavior

Desktop: persistent or collapsible sidebar, top command/search area, flexible widget grid, comfortable maximum content width. Tablet: collapsible sidebar, adaptive two-column widgets. Phone: drawer or compact bottom/navigation bar, single-column cards, touch-friendly controls, no unintended horizontal scrolling (data tables may explicitly scroll). Use appropriate keyboard, screen reader and touch behavior throughout.

## 3. Information architecture and navigation

### 3.1 Public vs. private

```mermaid
flowchart TD
    OS[WILL OS] --> PUB[Public identity]
    OS --> PRIV[The Sanctuary / Private workspace]
    PUB --> ME[Me-Myself]
    PUB --> PORT[Portfolio]
    PUB --> PLAY[The Playground]
    PUB --> GAL[Selected public gallery]
    PRIV --> LIFE[Life]
    PRIV --> WORK[Work]
    PRIV --> VAULT[The Vault]
    PRIV --> LAB[The Laboratory]
    PRIV --> ARC[The Archive]
    PRIV --> COMP[Companion]
    PRIV --> SET[Settings]
```

Public visitors may see an approved introduction, portfolio, projects, minigames, and explicitly published photographs. Private content (finance, records, work journals, personal notes, calendars, health/fitness entries, private photos and credentials) is never automatically made public.

### 3.2 Proposed routes

These routes are a proposal, not a requirement to move the existing website. For the preferred separate-origin setup, public routes live on the public site and private routes on the protected app origin.

| Route | Screen | Access |
|---|---|---|
| `/` | Public landing/identity hub or private overview on the private origin | Depends on origin |
| `/me-myself` | Me-Myself app launch/landing | Public |
| `/portfolio` | Selected projects and achievements | Public |
| `/playground` | Existing and new public minigames | Public |
| `/gallery` | Explicitly published photos | Public |
| `/app` | Private overview | Owner only |
| `/app/life` | Personal management hub | Owner only |
| `/app/life/finance` | Finance dashboard | Owner only |
| `/app/life/calendar` | Calendar and tasks | Owner only |
| `/app/life/fitness` | Fitness | Owner only |
| `/app/work` | Professional workspace | Owner only |
| `/app/work/data-studio` | Private data workspace | Owner only |
| `/app/work/journal` | Work journal | Owner only |
| `/app/work/career` | Career development | Owner only |
| `/app/vault` | Knowledge vault | Owner only |
| `/app/lab` | Developer lab | Owner only |
| `/app/lab/developer` | Developer utilities | Owner only |
| `/app/lab/projects` | Project monitor | Owner only |
| `/app/lab/ai` | AI studio | Owner only |
| `/app/archive` | Digital memories | Owner only |
| `/app/archive/creative` | Creative studio | Owner only |
| `/app/companion` | Personal companion | Owner only |
| `/app/settings` | Settings, privacy and backups | Owner only |

Primary navigation: Overview, Me-Myself, Life, Work, Knowledge Vault, Developer Lab, Archive, Companion, Settings. Use expandable sub-navigation for module-specific tools. Public navigation must not reveal private data, titles of private notes, or other sensitive metadata.

### 3.3 Application registry

Use a typed module registry to drive navigation, application launcher, command palette, feature flags and planned module states. Example contract (illustrative, adapt to the repository):

```ts
type AppModule = {
  id: string;
  label: string;
  description: string;
  category: 'identity' | 'life' | 'work' | 'knowledge' | 'lab' | 'archive' | 'system';
  visibility: 'public' | 'private';
  status: 'available' | 'planned' | 'disabled';
  icon: string;
  route?: string;
  externalUrl?: string;
  children?: AppModule[];
};
```

Validate duplicate IDs, route collisions and allowed external URLs. Do not use registry visibility or React route guards as the sole security boundary. Private authorization must be enforced at the hosting/API layer where applicable.

## 4. Dashboard and interaction design

### 4.1 Overview concept

The private dashboard should provide a useful at-a-glance briefing and fast access to applications. Proposed desktop wireframe:

```text
┌─────────────────────────────────────────────────────────────────┐
│ W I L L .             Search / Ctrl+K       Alerts     Profile │
├───────────────┬─────────────────────────────────────────────────┤
│ Overview      │ PERSONAL WORKSPACE / OVERVIEW                   │
│ Me-Myself     │ Welcome, Will.                                  │
│ Life          │ Everything that matters, in one place.          │
│ Work          │ ┌─────────────────────────────────────────────┐ │
│ Vault         │ │ 01 / IDENTITY                               │ │
│ Lab           │ │ Me, Myself & I.                             │ │
│ Archive       │ │ My world. My rules. My creations.           │ │
│ Companion     │ │ Explore my universe                         │ │
│ Settings      │ └─────────────────────────────────────────────┘ │
│               │ ┌───────────────────┐ ┌─────────────────────┐ │
│               │ │ Finance           │ │ Schedule            │ │
│               │ │ Personal wealth   │ │ Plan your day       │ │
│               │ └───────────────────┘ └─────────────────────┘ │
│               │ ┌───────────────────┐ ┌─────────────────────┐ │
│               │ │ Knowledge         │ │ Projects            │ │
│               │ │ Learn and grow    │ │ Build something     │ │
│               │ └───────────────────┘ └─────────────────────┘ │
│               │ The Playground — games and experiments        │
│               │ Quick notes / today's tasks / upcoming events │
├───────────────┴─────────────────────────────────────────────────┤
│ WILL OS / VERSION                                      MMXXVI │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 Widgets and behavior

- Local time/date, default timezone Asia/Kuala_Lumpur, user configurable.
- Welcome/greeting, daily goals, quick notes and reminders.
- Upcoming events and calendar shortcuts when authorized.
- Finance snapshot with hide/reveal controls; never show actual sensitive amounts on public pages or mock data as real.
- Knowledge shortcuts and recent local notes, private only.
- Projects and GitHub links; display status only when actual data is available.
- Me-Myself identity card and Playground launcher.
- Configurable widgets, ordering, visibility and saved layout in later phases.
- Empty, loading, offline, error and planned states for every data-dependent widget.
- Search/command palette, notifications and profile/settings entry points; unavailable controls must be visibly disabled or omitted.
- Mobile: avoid dense multi-column layouts; keep quick actions near the top.

## 5. Complete functional specification

The following is the full target product backlog. Do not implement every module in Phase 1. Each module should expose its own UI, services and storage adapter, with a narrow public interface. Any cloud processing or integrations must follow Section 9.

### 5.1 Me-Myself / Identity (public, Phase 1 launch)

Purpose: preserve Will's existing personal website and let it form the public identity of the ecosystem.

Features:
- Launch the existing Me-Myself website from the application registry and dashboard.
- Personal introduction, public profile and selected portfolio projects.
- Existing minigames and any future approved games within The Playground.
- Selected photography, creative projects, achievements and optional public timeline.
- Shared branding and navigation in a later, separately approved change.
- Explicit publication control for any new content; no private-to-public automatic sync.

Acceptance: existing site remains reachable and unmodified; launcher opens the configured URL; external link state is clear; failure does not break the WILL OS shell. See Section 6 for migration rules.

### 5.2 Life / Personal Management (private, high priority)

#### Finance

- Income and salary tracking, gross and take-home amounts, fixed/variable allowances and deductions.
- Malaysian EPF, SOCSO, EIS and PCB estimates, with dated configurable rules and clear assumptions. Do not invent contribution rates or present estimates as official payroll calculations; verify against official sources before implementation.
- Expense entry, editing/deletion, category tags, transaction search and filtering.
- Monthly budget, spending breakdown, income vs. expenses, recurring subscriptions, renewal dates and reminders.
- Savings targets, progress and emergency fund tracking.
- Net worth snapshot (assets less liabilities) and optional financial projections with stated assumptions, not investment recommendations.
- CSV/Excel export, local backup, privacy masking and optional import with validation.
- Suggested values use integer sen or a reliable decimal representation to avoid rounding errors; default currency MYR.

Example workflow: enter salary and recurring expenses → review monthly cash flow → assign savings goals → export selected transactions or back up locally.

Acceptance: transactions persist on reload, totals derive from records, date filters work, sensitive amounts can be masked, and export matches the selected records. Payroll estimates must clearly show the applicable rule date and uncertainty.

#### Calendar, tasks and daily goals

- Local tasks with titles, dates, status, priority and optional notes.
- Daily/weekly agenda, personal goals, important dates and upcoming deadlines.
- Google Calendar integration (later phase), read-only initially; request only required scopes, show authorization and sync status, and handle revocation.
- Optional reminders and notifications; do not claim reliable reminders when the app is closed unless an appropriate notification/scheduling system is implemented and verified.
- Quick notes and daily briefing; weekly and monthly achievement summaries.

Acceptance: tasks can be added, completed, edited and deleted; timezone handling is correct; denied calendar permissions do not break local tasks.

#### Fitness

- Gym workout logs (exercise, sets, reps, weights), badminton session logs, duration and optional personal notes.
- Personal records, training frequency and progress charts.
- User-defined goals and achievements; optional measurements if explicitly entered.
- Local-only storage by default; no medical diagnosis or promises of health outcomes.

Acceptance: user can record and retrieve a session, filter by date/activity, and see correct history and simple aggregate statistics.

### 5.3 Work / Professional Workspace (private, high priority)

#### Data Studio / private data workspace

Purpose: speed up data entry and spreadsheet tasks, including unclassified source data, without uploading actual records by default.

Core capabilities:
- Custom entry forms and reusable templates; configurable column types, required fields, default values, validation and keyboard-first navigation.
- Rapid repeated entry, paste from tabular text, bulk edits, search, sorting and filters.
- Import CSV/XLSX, preview worksheets, select sheets and map columns; preserve original files and show transformation previews.
- Normalize dates, numeric formats, whitespace and missing values; classify records via user-defined rules; allow manual review and override.
- Duplicate detection with explicit matching criteria; never silently delete data.
- Excel merging and comparison, column mapping, unmatched-row reporting and change summaries.
- Interactive tables and charts, optional local DuckDB-Wasm queries for larger analytical datasets.
- Export validated data to Excel/CSV, with user-selected columns, sheet names and filenames.
- Import/export warnings for unsupported workbook features; do not promise lossless preservation of macros, styles, formulas or external links.
- Use Web Workers for expensive parsing when appropriate; avoid freezing the interface; provide progress and cancellation for large operations.
- No network calls carrying imported data; no telemetry or cloud AI classification by default. Support session-only mode and clear temporary working records on demand.
- Neutralize spreadsheet formula injection risks in exported untrusted text (e.g., values beginning with `=`, `+`, `-`, `@`, with care for legitimate numeric fields).

Example workflow: create a template → paste unclassified source records → validate → review suggested classifications/duplicates → export an XLSX file → delete session data if desired.

Acceptance: local import and export work with synthetic fixtures; validation flags incorrect rows; network inspection confirms records are not transmitted; exports reopen and match the approved data; user can cancel, clear or undo where promised. Employer policy must permit the use of any work data; local storage alone does not make an unapproved personal tool compliant.

#### Work Journal

- Daily work summary (日结), weekly report (周报), monthly report (月报).
- Sections for completed work, learning/new knowledge, captured insights, blockers, next steps and plans.
- English and Chinese templates, editable output and Markdown/plain-text export; PDF export may be added later.
- Tagging, date filtering, review history and copy-to-clipboard.
- Optional rule-based report compilation from local entries; cloud AI assistance only for approved non-confidential data with explicit consent.

Acceptance: entries persist locally, templates generate editable drafts, and weekly/monthly reports summarize the selected dates without inventing achievements or duplicating entries.

#### Career

- Skill matrix covering front-end engineering, AI, data analytics/science, databases, cloud and other user-defined tracks.
- Learning roadmap, course/certification tracking, skill-level notes and project evidence.
- Career milestones, work achievements and salary progression (private).
- Resume draft generator and selected portfolio project publishing workflow.
- Optional job/application tracker and decision comparison for roles, compensation and commute (future backlog).

Acceptance: create/update skills and milestones, link projects, export selected resume material, and keep private career records separate from public achievements.

### 5.4 The Vault / Knowledge Management (private, high priority)

- Markdown editor and preview; bilingual English/Chinese notes.
- Tags, folders/collections, full-text local search and note links/backlinks.
- Training notes, learning resources, revision materials, PDFs and document metadata.
- PDF organization and browser-side viewing when supported; optional local text extraction/indexing, with limitations documented for scanned files.
- Revision flashcards, quiz creation, learning progress and optional non-confidential AI question generation.
- Import/export Markdown and selected attachments; backup/restore.
- Sanitize rendered Markdown/HTML; restrict embedded remote content and avoid automatic fetches from private notes.

Acceptance: notes can be created, searched, edited, linked, tagged, exported and restored; markdown renders safely; private contents never appear in public search results.

### 5.5 The Laboratory / Developer Lab (private, optional public project showcases)

#### Developer Studio

- JSON formatting, minification and validation.
- Regex tester, with protections against excessive processing (e.g., worker timeout/limits).
- SQL formatting and learning utilities; any interactive database execution must be isolated and use approved data.
- Base64 encoding/decoding and other useful text utilities; explicitly state that encoding is not encryption.
- API tester with method, URL, headers, body, response and status display; handle browser CORS restrictions honestly and never bypass them through an unrestricted server proxy.
- Reusable snippets and prompt library, locally stored by default.
- File converter tools can share implementation with Creative Studio.

#### Project Monitor

- GitHub repository list and links, project statuses, milestones and changelogs.
- Optional GitHub API integration with least-privilege credentials.
- Cloudflare deployment links and real deployment status if configured; distinguish unknown/stale status from success.
- Website uptime/performance monitoring. Browser-only checks operate while active; scheduled remote checks require a separate approved service, URL allowlist and credentials as applicable.
- Track ongoing software projects and experiments; approved projects may be published on the portfolio.

#### AI Studio

- Local prompt library, prompt tags and reusable workflows.
- Optional model integrations, model response comparison, API token/cost tracking and conversation management.
- Optional document analysis, custom AI agents and AI-assisted learning for explicitly approved content only.
- Separate API access/billing may be required; a ChatGPT subscription does not automatically include API credits.
- Server-side secret management; no API keys in client bundles or source control.
- Show which data is sent, to whom and for what purpose before external processing; allow local-only workflows when no API is configured.

Acceptance: local developer tools function without remote services; invalid input receives clear errors; project integrations gracefully handle missing credentials/rate limits; AI features do not transmit content without authorization and explicit consent.

### 5.6 The Archive / Digital Memories (private, optional public gallery)

- Personal photographs, memories, travel collections, university/internship/career milestones and meaningful documents.
- Year-based browsing, tags, photo filtering and interactive timeline.
- Personal achievements, yearly reflections and optional time capsule entries.
- Explicitly selected photography can be published to the public gallery, preferably with metadata/EXIF review and an explicit confirmation.
- Store media locally or in an explicitly approved private cloud; do not auto-upload.
- Manage file size/storage quota; provide export/delete and avoid accidentally exposing private attachments.

#### Creative Studio

- Instagram Story collage generator (9:16), horizontal/vertical layouts, adjustable image arrangement, equal-size or hero-image layouts, padding and background choices.
- Clean black/white layouts, preserving original photos/colors by default; no additional words/decor unless requested.
- Image resizing, compression, file format conversion and local PDF/image utilities where supported.
- Preview, undo/reorder, local export; never overwrite source photos.
- Keep the iPhone editor usable in portrait and landscape, including when opened from the Home Screen. Support individual photo crops, pinch and drag with slider alternatives, and a reachable Export button while settings scroll. Preserve the crop on rotation and keep selection indicators out of saved images.
- Let iPhone owners share the edited image to the iOS share sheet and choose Save Image. Keep a local file download available, preserve edits on cancel, and keep the preview and actions reachable from the Home Screen in landscape.
- Optional video cover/end-card templates and creative projects as future extensions.

Acceptance: select photos locally, arrange into a 9:16 layout, export an image, preserve source files and verify no automatic upload. Private photos remain private unless explicitly published.

### 5.7 Companion / Personal Assistant (private, future development)

Create an optional digital character inside WILL OS, inspired by a luxury gentleman, white suit/metallic or fantasy-robot visual design, clean and slightly mysterious. Avoid a cat-like design as a proposed aesthetic preference.

- Customizable appearance, themes, personality and optional progression.
- Reminders, quick commands, dashboard shortcuts, daily and weekly summaries.
- Natural language command interface and optional AI responses in a later phase.
- User-defined permissions: companion only reads approved local records and only invokes enabled actions.
- Require confirmation before destructive, external or sensitive actions.
- Deterministic local actions should remain available without AI; never simulate a completed action if it did not execute.

Acceptance: companion can be hidden or disabled, respects privacy and motion settings, and cannot bypass module permissions or transmit private data silently.

### 5.8 Settings and system management

- Appearance/theme, motion, layout density, widget visibility, timezone, language preferences and module visibility.
- Account and authentication status; manage/revoke approved integrations.
- Privacy mode, storage mode and local data inventory.
- Backup, restore, export and deletion controls with confirmation and clear effects.
- Application version, changelog, help and diagnostics without sensitive payloads.
- Feature flags for planned modules; settings persist locally; defaults are safe.

Acceptance: preference changes survive reload; privacy controls affect intended modules; backup/restore and destructive actions are explicit and testable; no secret values shown in diagnostics.

### 5.9 Additional future application ideas

These optional standalone applications can be modules or independently deployed apps registered in WILL OS. They are not mandatory for the MVP.

| Application | Purpose | Relative difficulty |
|---|---|---|
| Smart Excel Toolkit | Automate repetitive Excel operations | Advanced |
| Personal Fitness Lab | Gym and badminton performance | Medium |
| Travel Planner | Itineraries, expenses, destinations | Medium |
| Digital Wardrobe | Clothing collection and outfit planning | Medium |
| Subscription Tracker | Recurring payments and renewals | Easy |
| Personal Market Terminal | Metals, commodities, economic indicators | Advanced |
| Daily Work Journal | 日结、周报、月报 | Medium |
| File Converter Studio | PDF, image, Excel, CSV utilities | Medium |
| Personal Decision Engine | Compare purchases, jobs and major decisions | Medium |
| AI Learning Platform | Quizzes and learning progress | Advanced |
| Digital Time Capsule | Memories, letters and yearly reflections | Medium |
| Developer Toolkit | JSON, regex, SQL, Base64 and API tools | Medium |
| Website Monitor | Uptime and performance | Medium |
| Local Password Vault | Encrypted credential management | Very advanced; defer or use an established audited password manager instead |
| Digital Pet Dashboard | Interactive companion and progression | Advanced |

The Market Terminal must use legitimate data sources and honor licensing; do not scrape or publish employer/proprietary price data without permission. A password vault is security-critical and should not be implemented as a casual side module. Avoid storing raw passwords in ordinary WILL OS storage.

## 6. Me-Myself integration

### 6.1 Existing deployment

Previously proposed reference URL: `https://me-myself.limziwei2004.workers.dev/`.

Treat this URL and the earlier description of existing minigames as supplied planning context, not a verified inventory. The actual repository, live functionality, framework, licensing, dependencies, deployment configuration and current URL must be confirmed by Codex or the owner before changing anything. Do not infer the repository name from the deployment URL. Do not overwrite or deploy to this existing service.

### 6.2 Migration strategy

| Step | Method | Benefit | Timing |
|---|---|---|---|
| 1 | External link in typed application launcher | Zero migration, preserves original deployment | Phase 1 |
| 2 | Shared navigation, wordmark and design tokens where compatible | Consistent ecosystem experience | Phase 2 or later, separately approved |
| 3 | Independent apps under a common domain | Separate deployments, clear public/private isolation | Phase 3 or later, optional |
| 4 | Full source integration or shared monorepo | Unified reusable packages, greater migration complexity | Optional, only after audit |

Prefer a link over an iframe in Phase 1. Embedding may fail due to CSP/frame restrictions, cookies, focus/keyboard issues and responsive behavior; do not weaken security headers merely to embed a site. If an iframe is later requested, assess origin restrictions, sandboxing, messaging, accessibility and public/private separation first.

### 6.3 Example deployment topology

```text
will-os.com          public landing and identity hub
me.will-os.com       Me-Myself — independent public app
app.will-os.com      The Sanctuary — authenticated private dashboard
studio.will-os.com   optional separate private tools origin
```

These are illustrative domain names only; availability and ownership are not verified. A separate Cloudflare Workers address is sufficient for the first release. Domain purchase and DNS modifications require owner approval. Consider local development origins and the impact of origin changes on IndexedDB storage. If private modules use separate origins, each origin has its own local database unless an explicit migration/sync mechanism is provided.

### 6.4 Before modifying the existing project

- Locate and inspect the correct repository, README, existing AGENTS.md, package manager/lockfile, build scripts, routes and deployment configuration.
- Inventory existing pages, minigames, assets, dependencies, state, storage and external integrations.
- Verify that the original build and tests pass or document existing failures.
- Record a regression checklist and establish a rollback point.
- Propose shared navigation/branding changes separately from the initial WILL OS build.
- Use a new feature branch and preview; preserve behavior and accessibility.
- Never overwrite the live website without explicit authorization and successful validation.

## 7. Technical architecture and stack

### 7.1 Architecture principles

Use a modular, local-first browser application. React with Vite is the preferred initial choice instead of Next.js because most proposed private tools are client-side and do not need SSR. This is a recommended design decision, not a mandate to rewrite Me-Myself if it uses something else. Avoid unnecessary microservices or a complex backend. Add cloud data services only when a confirmed feature requires them.

```mermaid
flowchart TD
    B[Desktop / mobile browser] --> PUB[Public Worker / static assets]
    B --> AUTH[Owner authentication / edge access policy]
    AUTH --> APP[Protected private app / Worker static assets]
    APP --> UI[React shell + typed application registry]
    UI --> MOD[Independent feature modules]
    MOD --> LOCAL[IndexedDB / Dexie — local records]
    MOD --> PROCESS[Browser Web Workers / local data processing]
    MOD --> API[Optional authenticated API]
    API --> D1[Optional D1 — approved structured data]
    API --> R2[Optional R2 — approved files]
    API --> EXT[Optional Google Calendar / GitHub / AI APIs]
```

Cloudflare serves code/assets and can enforce access before returning the private application. Once loaded, browser-side modules process local data; Cloudflare does not need to receive local record contents. Distinguish application hosting traffic from data uploads. Do not claim that the hosting provider never receives any connection metadata.

### 7.2 Recommended technology stack

| Layer | Preferred technology | Notes |
|---|---|---|
| Front end | React + Vite | SPA, client-first; keep existing apps independent |
| Language | TypeScript | Strict mode and typed contracts |
| Styling | Tailwind CSS | Semantic CSS variables and reusable tokens |
| Components | shadcn/ui | Accessible primitives; adapt to brand |
| Motion | Motion | Subtle transitions; reduced motion |
| Icons | Lucide | Consistent iconography |
| Routing | React Router | Route-level lazy loading and fallback |
| UI state | Zustand | Lightweight cross-module UI state; not a second database |
| Charts | Recharts | Accessible visualizations with text summaries |
| Local database | IndexedDB + Dexie.js | Versioned schema, structured local persistence |
| Excel/CSV | SheetJS and suitable CSV parsing | Verify licensing, source and supported workbook features |
| Advanced analytics | DuckDB-Wasm | Optional, lazy-loaded, local worker processing |
| Backend | Cloudflare Workers | Only necessary APIs/edge logic; static assets hosting |
| Cloud database | Cloudflare D1 | Optional approved sync data, not required for MVP |
| Cloud file storage | Cloudflare R2 | Optional approved attachments, not required for MVP |
| Authentication | Cloudflare Access or appropriate alternative | Verify support for selected hostname and deployment |
| PWA | Web app manifest/service worker tooling | Later phase, secure cache strategy |
| Version control | GitHub | Separate new WILL OS repository initially |
| Unit/integration tests | Vitest | Test data logic, stores and components |
| End-to-end tests | Playwright | Test critical flows and responsive behavior |
| Development environment | VS Code + Codex | Follow AGENTS.md and staged implementation |
| Optional AI | Approved provider APIs / Cloudflare AI tools | No automatic AI calls; explicit opt-in, separate cost controls |

Before installing, confirm compatible package versions, licenses, official deployment instructions and the chosen Cloudflare CLI/configuration. Do not install both alternative CLI workflows or migrate existing configurations without a reason. For any existing project, preserve its pinned tools and deployment config unless migration is approved. Use lockfiles and avoid unnecessary dependencies. Check official documentation for current pricing, limits, authentication options and platform compatibility; this specification does not promise a particular free-tier allowance or cost.

### 7.3 Module boundaries

- `app`: application bootstrap, providers, route registration, error boundaries.
- `components`: shared primitives, layout, charts, accessible dialogs and notifications.
- `modules`: feature-owned pages/components, domain logic, repository adapters and tests.
- `database`: schema migrations, transaction helpers, backup/export validation and repositories.
- `services`: external API clients and shared utilities with explicit input/output contracts.
- `stores`: shared UI state, preferences and command palette state; persistent records belong in the local database.
- `security`: authentication state, data policy, sensitive-action confirmation, sanitization and secret-handling boundaries.
- Keep modules loosely coupled; cross-feature data access goes through typed services, not direct mutation of another module's state.
- Use lazy imports for heavy libraries (Excel, PDF, analytics, image processing).

### 7.4 Suggested local data models

Planning-level examples; implement only the tables needed for the phase and adapt after reviewing actual requirements. IDs can be UUIDs; dates and timestamps must distinguish date-only values from UTC instants. Validate schemas and migrations. Avoid real personal records in seed data.

| Entity | Example fields |
|---|---|
| `preferences` | id, theme, timezone, locale, reducedMotion, privacyMode, layout |
| `widgets` | id, moduleId, order, visibility, config |
| `tasks` | id, title, dueDate, completedAt, priority, notes, createdAt, updatedAt |
| `transactions` | id, type, amountMinor, currency, categoryId, date, note, timestamps |
| `categories` | id, label, type |
| `savingsGoals` | id, name, targetMinor, savedMinor, targetDate |
| `subscriptions` | id, name, amountMinor, cycle, nextRenewal, status |
| `fitnessSessions` | id, activityType, date, duration, exercises, notes |
| `notes` | id, title, markdown, tags, folderId, timestamps |
| `noteLinks` | id, sourceNoteId, targetNoteId |
| `attachments` | id, localBlobRef, name, mimeType, size, ownerType, ownerId |
| `journalEntries` | id, date, completedWork, learning, insights, blockers, nextSteps, tags |
| `skills` | id, category, name, level, goals, evidenceRefs |
| `dataTemplates` | id, name, version, columnDefinitions, validationRules |
| `dataSessions` | id, templateId, rows or local table ref, timestamps, retentionMode |
| `projects` | id, name, repoUrl, deploymentUrl, status, notes |
| `prompts` | id, title, content, tags, version, timestamps |
| `archiveItems` | id, type, title, date, tags, attachmentRefs, publicationState |
| `companionPreferences` | id, appearance, enabledActions, enabled, motionSettings |

Avoid persistent storage for session-only Data Studio imports. Keep attachment references consistent during deletions and restores. Treat cloud sync as a future separate architecture requiring conflict resolution, data classification and user opt-in.

## 8. Repository structure and engineering conventions

### 8.1 Proposed repository

Create a separate GitHub repository named `will-os` if available. Do not merge with Me-Myself in Phase 1. The following represents the planned structure; empty future module directories are optional. Do not create meaningless boilerplate just to match a tree.

```text
will-os/
├── src/
│   ├── app/
│   │   ├── router.tsx
│   │   ├── providers.tsx
│   │   └── module-registry.ts
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── charts/
│   ├── modules/
│   │   ├── dashboard/
│   │   ├── me-myself/
│   │   ├── finance/
│   │   ├── calendar/
│   │   ├── fitness/
│   │   ├── data-studio/
│   │   ├── work-journal/
│   │   ├── knowledge/
│   │   ├── career/
│   │   ├── developer/
│   │   ├── projects/
│   │   ├── ai-studio/
│   │   ├── archive/
│   │   ├── creative/
│   │   ├── companion/
│   │   └── settings/
│   ├── database/
│   ├── hooks/
│   ├── services/
│   ├── stores/
│   ├── security/
│   └── styles/
├── public/
├── tests/
├── docs/
│   ├── MASTER_PLAN.md
│   ├── ARCHITECTURE.md
│   ├── DESIGN_SYSTEM.md
│   ├── SECURITY.md
│   └── ROADMAP.md
├── AGENTS.md
├── README.md
├── CHANGELOG.md
├── .gitignore
├── package.json
└── [tool-specific config and lockfile]
```

### 8.2 Documentation responsibilities

| File | Required content |
|---|---|
| `docs/MASTER_PLAN.md` | This full specification, updated through reviewed decisions |
| `docs/ARCHITECTURE.md` | Runtime architecture, module boundaries, data models, auth boundary, hosting topology |
| `docs/DESIGN_SYSTEM.md` | Brand, tokens, typography, components, interaction/accessibility rules |
| `docs/SECURITY.md` | Threat model, data policies, storage, auth, secrets, backup, incident response |
| `docs/ROADMAP.md` | Phases, actual status, priorities, acceptance criteria and deferred work |
| `AGENTS.md` | Codex instructions, commands, boundaries, validation and approval rules |
| `README.md` | Purpose, setup, run/test/build instructions, feature status and safe demo data |
| `CHANGELOG.md` | Meaningful versioned changes, fixes and breaking migrations |

Use the actual configured project scripts (e.g., `npm run dev`, `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e` if npm is chosen). Establish these scripts rather than assuming they already exist. Use the existing package manager if a project has been initialized. Keep changes reviewable; document deviations and never mark unrun tests as passed.

## 9. Data architecture, privacy and security

### 9.1 Data classification and storage policy

| Data category | Default | Restrictions |
|---|---|---|
| Public portfolio and public minigames | Cloud-hosted static content | Explicitly publish only approved content |
| Personal expenses, salary and savings | Local IndexedDB | No cloud sync unless explicitly enabled |
| Private notes, journal, goals and skills | Local IndexedDB | Exclude from public search and telemetry |
| Company-related information | Local/session-only, if employer permits | No external AI, upload, repository, telemetry or unauthorized device storage |
| Imported Excel/CSV files | Browser-side processing, session-only where possible | No remote parsing; user controls persistence and deletion |
| Private photographs/documents | Local; optional approved private cloud | No automatic publishing, uploading or metadata exposure |
| UI preferences | Local | Avoid storing secrets |
| API credentials | Approved server-side secret store or secure auth mechanism | Never in client bundle, localStorage, logs or GitHub |
| Approved synchronized data | Optional D1/R2 or other approved provider | Separate permission, minimization, retention and deletion controls |

Local-only data is not automatically synchronized between devices. Local browser storage is not automatically encrypted; it is subject to browser profiles, device access, malware, XSS, data eviction and clearing. Authentication protects the hosted application and API but is not equivalent to encrypting local IndexedDB. Plan encrypted backups and device-level protection. Do not claim complete confidentiality solely because processing is local.

### 9.2 Authentication and authorization

- Prefer separate public and private deployment origins to isolate cookies and local browser storage.
- Protect the private application at the edge/server, not just via UI visibility or client-side routing. Use Cloudflare Access when compatible with the selected hostname/configuration; otherwise use a proper authentication service and server-side enforcement.
- Restrict authorization to the owner's approved identity; configure deny-by-default rules; verify login, logout and unauthorized access behavior.
- Protect private API routes and resources independently; verify identity/token claims and authorization server-side. Disable or protect alternate origin/preview URLs that bypass access policies.
- No hard-coded demo passwords, password-in-URL parameters or localStorage-only login flags as production authentication.
- Session expiration and reauthentication for high-risk actions where appropriate. Define what logout does to local caches and persisted records; do not assume logout automatically deletes local data.
- On shared devices, warn that local records may remain accessible to anyone who controls the browser profile/device. Consider a later encrypted local vault/unlock mechanism if needed, with vetted cryptography and clear recovery limitations.

### 9.3 Secure coding and network rules

- No credentials, personal records, company data or actual financial data in repositories, screenshots, sample data, tests, logs or CI artifacts.
- Use synthetic fixtures only; `.gitignore` local secrets, backups, imports and generated sensitive files. Scan changes for secrets before commits.
- Validate/sanitize user input, uploaded files, Markdown, URLs and external responses. Avoid unsafe HTML injection, untrusted scripts and unrestricted cross-origin messaging.
- Use appropriate CSP, HTTPS and security headers, narrow CORS, secure cookies where relevant, and protect mutation endpoints against CSRF when cookie-based authentication is used.
- Use self-hosted/bundled assets where possible on private pages. No third-party analytics, error reporting or tracking in private modules by default. Redact sensitive information from all diagnostic output.
- Avoid sending actual records to Codex, third-party AI services or external APIs. Explicitly disclose external data transfers and require user consent for approved non-confidential data.
- No public proxy that permits arbitrary server-side requests. External services must use approved endpoints, scopes and rate limits; prevent SSRF and accidental leakage.
- Verify dependency provenance, pin lockfiles, audit updates and avoid unreviewed remote script loading.

### 9.4 Backup, restore and portability

- Provide manual export with schema version, timestamp, module selection and data integrity verification.
- Offer encrypted backup before storing sensitive long-term records, using vetted Web Crypto primitives or a reviewed library (authenticated encryption, password-based KDF with random salt and appropriate parameters, unique nonce). Do not invent custom encryption.
- Do not store the backup passphrase with the backup. Explain loss of passphrase may mean loss of recoverability.
- Validate imported backup format, version, size and content. Preview restore effects, offer merge/replace only if clearly supported, and require confirmation for destructive operations.
- Test migrations against fixtures, include rollback/recovery guidance and verify exports can actually be restored.
- Show storage quota risks and last successful backup date. Offer persistent storage request where supported; do not guarantee it prevents eviction.
- Origin changes require explicit export/import or a migration process; local data does not automatically move between URLs.

### 9.5 Threat model and release gates

| Risk | Mitigation / verification |
|---|---|
| Unauthorized visitor reaches private area | Edge/server authorization; direct URL and alternate-host tests |
| XSS extracts local records | Sanitization, CSP, dependency hygiene, no unsafe HTML, origin isolation |
| Sensitive records appear in requests/logs | Network inspection with synthetic canary records; disable tracking |
| Browser data erased or device lost | Encrypted backups and tested restore; documented retention limits |
| Public gallery leaks private photos | Explicit publication flow, metadata review, isolated storage |
| External AI receives confidential material | Disabled by default; data classification, explicit consent, approved inputs only |
| Credentials accidentally committed | Secret store, .gitignore, scanning, rotate exposed secrets |
| Unapproved company data handling | Employer policy gate; no real records in development or cloud |
| Stale/incompatible client or migration | Versioned schema, migration tests, release preview and recovery instructions |
| PWA caches sensitive pages on shared device | Deliberate private cache policy, logout/offline behavior review; no sensitive API caching by default |

If authentication is not configured in a development environment, show a clearly labeled local-only demo mode with synthetic data; never expose a real-data private workspace publicly. Production release is blocked until the chosen access control and data handling requirements are verified.

## 10. Cross-cutting signature features

| Feature | Specification |
|---|---|
| Command Palette | Ctrl+K / Cmd+K, searchable modules and commands, keyboard navigation; private search only within authorized workspace |
| Focus Mode | Hide distracting widgets and optional companion; preserve essential actions |
| Privacy Mode | Mask financial figures and selected sensitive information; presentation-only, not access control or encryption |
| Custom Widgets | Rearrange, resize where practical, toggle and save layout; provide reset |
| App Launcher | Typed registry of existing and future websites, launch from overview and search |
| Digital Companion | Optional gentleman-style assistant, permissions and quick commands |
| Annual Wrapped | Yearly summary of achievements, activities and milestones from actual records |
| Time Machine | Browse memories, career achievements and timeline by year |
| Universal Search | Local search across approved notes, records, apps and projects; exclude private content from public index |
| System Changelog | Display actual versions, features, fixes and migration notices |
| Offline Mode | Local tools and approved cached app shell work without network when supported; clear unavailable online features |
| Workspace Profiles | Personal, professional and developer layouts with independent widget preferences |

Implement only the foundational launcher and navigation in Phase 1; other cross-cutting features can be introduced incrementally. A command palette may be included in Phase 1 if scope allows, but must not depend on unavailable modules. Annual Wrapped and summaries should use actual recorded data and identify incomplete coverage.

## 11. Development roadmap and checklist

The original roadmap proposes eight part-time development weeks followed by future expansion. These are suggested milestones, not promised durations; revise after inspecting the repository and measuring actual complexity. Prioritize a secure, working foundation over deadlines. Do not start the next phase automatically just because its checklist exists. The owner approves each new phase.

### Phase 1 — Foundation (v0.1, suggested Week 1)

**Goal:** A deployable, responsive shell with the existing app launcher and a secure private workspace boundary.

- [ ] Create or initialize the new WILL OS GitHub repository, with owner approval.
- [ ] Build responsive dashboard and navigation (desktop/tablet/mobile).
- [ ] Create reusable design system, tokens, components and theme handling.
- [ ] Integrate Me-Myself as an existing external application; preserve original site.
- [ ] Implement private workspace authentication architecture and enforce access before any real private data is used.
- [ ] Deploy a preview to Cloudflare only with the owner's approval; verify access configuration.

Supporting implementation tasks:

- [ ] Read existing repository instructions and inspect the environment before scaffolding.
- [ ] Create the required documentation files and define the typed application registry.
- [ ] Implement public landing/identity links and private overview with distinct boundaries.
- [ ] Add clear planned/disabled states for future modules; no fake metrics or working-looking inert buttons.
- [ ] Add keyboard navigation, mobile menu, focus indicators, reduced-motion support and error boundaries.
- [ ] Establish lint, typecheck, unit tests, production build and basic end-to-end checks.
- [ ] Test direct URL access, alternate URLs, owner-only authorization and logout behavior if authentication is configured.
- [ ] Document setup, limitations, preview configuration and any unresolved security blockers.

**Exit criteria:** the shell builds and navigates correctly; registry links work; existing Me-Myself is untouched; mobile and desktop layouts are usable; public/private access is verified before release; no real sensitive information is used; future modules are clearly identified as planned. If external authentication credentials or hosting setup are unavailable, finish a synthetic local-only development shell, mark production deployment blocked, and document the exact missing steps.

**Explicitly defer:** finance calculations, actual expense storage, work datasets, real calendar OAuth, AI APIs, media archive, advanced analytics and cloud synchronization. Do not build all future screens at once beyond lightweight placeholders.

### Phase 2 — Daily Life (v0.2, suggested Week 2)

**Goal:** First genuinely useful daily personal tools, backed by local persistence.

- [ ] Personal finance dashboard (MYR, income/expense views, savings and budget summaries).
- [ ] Income and expense tracker, filters, edit/delete and CSV/XLSX exports.
- [ ] Task manager and daily goals.
- [ ] Quick notes.
- [ ] Local database, versioned schema and backup/restore system.

Additional backlog: subscription tracking, salary/payroll estimates after official rule verification, basic privacy mask, finance charts, initial fitness logging and settings improvements. If payroll integration is not ready, offer manual deductions rather than inaccurate calculations. Implement encrypted backup before sensitive real-world use.

**Exit criteria:** local CRUD persists, numerical totals are tested, timezone and currency defaults work, exported records match inputs, backups restore in a clean browser profile, and no private payloads leave the device by default.

### Phase 3 — Professional Tools (v0.3, suggested Weeks 3–4)

**Goal:** Deliver time-saving work and knowledge tools.

- [ ] Private data-entry workspace with custom templates and keyboard navigation.
- [ ] Excel/CSV import and export.
- [ ] Data validation, classification rules, cleaning, duplicate review, merge/comparison.
- [ ] Daily work journal, bilingual 日结/周报/月报 templates.
- [ ] Knowledge vault with local Markdown notes, search and tags.

Additional backlog: PDF organization, local flashcards, local analytics (DuckDB-Wasm if justified), session-only processing, worksheet previews, configurable export and knowledge links.

**Exit criteria:** test using synthetic datasets; imports/exports are correct; review transformations before destructive edits; network tests show no imported records leave the browser; journal reports use actual selected entries; private notes render safely. Do not use employer data until policy and approval are confirmed.

### Phase 4 — Developer Lab (v0.4, suggested Weeks 5–6)

**Goal:** Make WILL OS a home for development, technical learning and projects.

- [ ] GitHub project dashboard and repository links.
- [ ] Developer utilities: JSON, regex, SQL, Base64 and API tools.
- [ ] Career and skill tracker.
- [ ] Prompt management.
- [ ] Website monitoring with clearly defined online/scheduled limitations.

Additional backlog: command palette, reusable snippets, optional deployment status, project changelogs, portfolio publication workflow and career resume exports.

**Exit criteria:** offline tools work without APIs; external integrations handle missing credentials/permissions/rate limits; statuses are grounded in actual results; no tokens appear in browser bundles or logs; career records stay private by default.

### Phase 5 — Personal Ecosystem (v0.5, suggested Weeks 7–8)

**Goal:** Broaden day-to-day utility, creative capabilities and device support.

- [ ] Google Calendar integration (read-only initially, explicit OAuth setup).
- [ ] Photography archive and year-based timeline.
- [ ] Instagram Story layout maker (9:16, source-preserving local export).
- [ ] Progressive Web App support and deliberate offline/cache policy.
- [ ] Performance and accessibility testing across supported devices.

Additional backlog: custom widgets, focus mode, workspace profiles, time capsules, travel planner, wardrobe, fitness enhancements, archive filters and selected public gallery. Assess storage, cache, authentication and backup interactions before enabling offline private content.

**Exit criteria:** calendar consent and revocation tested, timezone handling verified, photos are not auto-uploaded, original images remain untouched, offline behavior matches documentation, and mobile performance/accessibility is validated.

### Phase 6 — Intelligence (v1.0+, future expansion)

**Goal:** Add optional intelligence without compromising privacy or core reliability.

- [ ] Optional AI assistant with provider choice and explicit cost/permission controls.
- [ ] Digital companion with customizable gentleman/fantasy-robot appearance.
- [ ] Natural language commands with restricted, authorized actions.
- [ ] Daily/weekly summaries and annual Wrapped from actual recorded data.
- [ ] Optional secure cross-device synchronization with explicit data selection.

Additional backlog: AI question generation, model comparison, token/API cost dashboard, reusable workflows and custom agents, universal search, market terminal, broader application integrations and time machine features.

**Exit criteria:** core app works without AI; AI operations show data destinations and consent; action execution is verified and sensitive actions require confirmation; sync is opt-in with documented conflict resolution, deletion, export and privacy implications. Assess separate API charges and hosting limits before enabling paid resources.

### Roadmap status reporting

Use the six phase checklists in `docs/ROADMAP.md`; initialize all tasks as incomplete unless actual evidence shows completion. Record owner approval, implementation PR/commit, test evidence, known limitations and deferred items. Display progress as completed planned tasks / total planned tasks; a percentage is a task-count indicator, not a time estimate. Keep subtask changes explicit so progress remains meaningful.

## 12. Testing and acceptance criteria

### 12.1 Test strategy

| Layer | Examples |
|---|---|
| Unit | Currency math, date formatting, validators, module registry, parsing, transformations |
| Component/integration | Forms, dialogs, route layouts, loading/error states, IndexedDB CRUD and schema migrations |
| E2E | Public navigation, Me-Myself launch, authenticated/unauthorized routes, mobile sidebar, settings, backup restore |
| Privacy/security | Synthetic canary data stays out of requests/logs, XSS sanitization, alternate URL bypass attempts, secret scanning |
| Accessibility | Keyboard-only navigation, focus management, contrast, labels, reduced motion, screen reader spot checks |
| Performance | Lazy-loading, production build size, responsive layout, large file processing, non-blocking interactions |
| Regression | Existing functionality after module additions; Me-Myself unchanged in Phase 1 |

Test at representative viewports (e.g. 360, 390, 768, 1024, 1440 px) and supported browser versions. Use synthetic fixtures only. Browser support for PWA, file APIs and storage quotas varies; document known limitations and provide graceful fallback.

### 12.2 Phase 1 acceptance matrix

| ID | Requirement | Evidence |
|---|---|---|
| P1-01 | App starts/builds with documented commands | Successful actual build output |
| P1-02 | Shared visual identity and responsive layout | Desktop/mobile screenshots or E2E tests |
| P1-03 | Registry-based navigation | Unit tests plus route navigation checks |
| P1-04 | Me-Myself opens configured existing URL | Link test; live-site verification if accessible |
| P1-05 | Existing deployment not modified | No edits/deployments to original project |
| P1-06 | Planned modules clearly labeled | UI inspection/test |
| P1-07 | Owner-only private access | Actual authenticated/unauthenticated direct-route and API tests in configured preview |
| P1-08 | No sensitive records or secrets in repo | Repository review and secret scan |
| P1-09 | Keyboard navigation, reduced motion, readable contrast | Accessibility review and tests |
| P1-10 | Required documentation exists and matches implementation | File review |
| P1-11 | Errors and missing integrations handled truthfully | Tests and UI checks |
| P1-12 | Preview release is separately approved and secure | Owner approval and deployment verification; otherwise mark blocked |

### 12.3 Definition of done (all phases)

- Feature meets relevant user-facing acceptance criteria and has no known critical security defect.
- Code is typed, reviewable, documented and uses shared components appropriately.
- Tests cover important happy paths, edge cases and failures.
- Run actual lint, typecheck, unit tests, build and applicable E2E tests. Report skipped/unavailable tests and reasons.
- Review privacy policy, network behavior, secret handling and data retention for affected modules.
- Check desktop and mobile usability and accessibility.
- Update roadmap/changelog/documentation with real implementation status.
- Avoid unapproved production deployment, external transmission or paid resources.
- Describe any changes in architecture, dependencies or feature scope before treating them as accepted.

## 13. Deployment, maintenance and operations

### 13.1 Environments and deployment

- Local development: synthetic data, no production secrets, no real employer records.
- Preview: isolated branch/build, protected private routes, separate non-production resources if used.
- Production: public and private origins isolated where practical; authorization and resource boundaries verified.
- Prefer Cloudflare Workers with static assets for new applications; consult official instructions for the actual framework and selected CLI. Keep existing Me-Myself deployment configuration unchanged.
- Use GitHub version control, feature branches and CI checks. Automated builds/deployments should be enabled only after owner approval and proper environment isolation.
- Configure SPA route fallback and ensure public fallback routes cannot bypass private authentication.
- Verify security headers, access policies, environment variables, build output and any custom domain configuration.
- Never bind preview environments to production databases by default. No accidental production data modifications during tests.

### 13.2 Operational requirements

- Track version, release notes and known issues. A failed deployment must not be shown as successful.
- Maintain rollback guidance for code and separate recovery procedures for data/schema migrations; rolling back code does not restore deleted data.
- Monitor errors without recording sensitive content; private analytics/remote telemetry remain disabled by default.
- Review dependency vulnerabilities and rotate credentials when needed.
- Track storage usage and perform periodic manual backup verification.
- If optional uptime monitoring, cron jobs or sync are enabled later, document their schedules, data flows and costs; don't imply they exist before implementation.
- Keep modules independently disableable and integrations revocable.

### 13.3 Reference documentation to verify during implementation

These are starting points, not a claim that specific current features, plan entitlements or pricing have been verified for the owner's account:

- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Workers static assets: https://developers.cloudflare.com/workers/static-assets/
- Cloudflare Access: https://developers.cloudflare.com/cloudflare-one/access-controls/
- Cloudflare D1: https://developers.cloudflare.com/d1/
- Cloudflare R2: https://developers.cloudflare.com/r2/
- Vite: https://vite.dev/guide/
- React: https://react.dev/
- Dexie: https://dexie.org/docs/
- Playwright: https://playwright.dev/docs/intro
- Google Calendar API: https://developers.google.com/workspace/calendar/api/guides/overview

Verify package APIs and platform support against official, current documentation before committing implementation decisions. Avoid introducing new services solely because they exist.

## 14. Codex working instructions

This section is the complete implementation brief to give Codex when opening the new WILL OS repository. The preceding sections are the full product specification and future backlog.

### 14.1 Initial Codex prompt (copyable)

```text
# Project: WILL OS

Read docs/MASTER_PLAN.md in full (or WILL_OS_MASTER_PLAN.md if it has not yet been moved). Treat it as the product specification. Review existing AGENTS.md instructions, repository state, dependencies and deployment configuration before changing anything.

Build a modular, privacy-first personal digital operating system called WILL OS. It is a unified long-term ecosystem for personal management, professional productivity, knowledge management, developer utilities, creative projects and personal memories. Do not implement all modules at once.

Existing application:
https://me-myself.limziwei2004.workers.dev/
Confirm the URL and actual existing repository/feature inventory if necessary. Preserve the existing site, including its minigames if present. Initially integrate it through a typed application launcher as an external link. Do not modify its source or production deployment.

Preferred stack: React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Motion, Lucide, React Router, Zustand, IndexedDB/Dexie.js, Cloudflare Workers static assets, Vitest and Playwright. Use the actual repository's pinned compatible tooling and validate current official documentation. SheetJS, Recharts, DuckDB-Wasm, D1, R2 and optional integrations are for later modules as specified in the master plan. No unnecessary cloud services.

Design: premium, luxurious, minimalist, slightly futuristic and editorial. Obsidian black, ivory white and metallic silver; generous whitespace, subtle motion, strong hierarchy, responsive layouts, accessible typography and consistent semantic design tokens. Avoid excessive gradients, decorative clutter and unnecessary animation. Wordmark: W I L L . Tagline: My World. Redefined.

Main navigation: Overview, Me-Myself, Life, Work, Knowledge Vault, Developer Lab, Archive, Companion, Settings. Distinguish public identity and the authenticated private workspace (The Sanctuary). Use a typed, extensible module registry; support clear planned module states. The Laboratory, The Vault, The Playground and The Archive are sub-brands as specified.

Architecture: independent feature modules, reusable components, local-first processing, versioned local database, responsive design, keyboard accessibility, backup/restore plan, no automatic uploading of sensitive records, secure credential handling, explicit opt-in for any external data processing. Private authorization must be enforced at the edge/server when hosting private resources, not only by client-side guards. Local storage is not automatically encrypted. No real personal or employer data in development, code, tests, AI prompts, logs or GitHub.

Before implementing features, create or update:
- docs/MASTER_PLAN.md
- docs/ARCHITECTURE.md
- docs/DESIGN_SYSTEM.md
- docs/SECURITY.md
- docs/ROADMAP.md
- AGENTS.md
- README.md
- CHANGELOG.md

Implement Phase 1 only: application foundation, responsive dashboard, navigation, design system, module registry, authentication architecture and existing Me-Myself launcher. Use mock data only, label unfinished modules clearly, and document external configuration requirements. Do not implement real financial records, company data, AI integrations or cloud synchronization yet.

If the repo is empty, propose and establish the minimal structure; if it is not empty, preserve compatible existing conventions. Do not overwrite unrelated changes or migrate existing deployments. Check package versions and official deployment guidance. Ask for approval before production deployment, domain changes, paid services, real-data handling, or edits to Me-Myself.

Run configured linting, type checking, unit tests, build verification and relevant end-to-end tests. Verify authorization and network privacy in the configured preview before claiming release readiness. If credentials or hosting are unavailable, implement a clearly labeled synthetic local-only demo and report the deployment blocker; never fake production authentication or test results.

At completion, provide a summary of changes, files, commands, test results, limitations, decisions and next recommended phase. Update the roadmap and changelog with actual completed items only. Stop after Phase 1 until I explicitly approve the next phase.
```

### 14.2 Suggested AGENTS.md content

Codex should create an actual root `AGENTS.md` tailored to the repository's commands and architecture. Use this as the starting template; respect existing higher-priority repository guidance and resolve conflicts explicitly.

```markdown
# AGENTS.md — WILL OS

## Source of truth
- Read docs/MASTER_PLAN.md, docs/ARCHITECTURE.md, docs/DESIGN_SYSTEM.md,
  docs/SECURITY.md and docs/ROADMAP.md before major changes.
- Implement the owner-approved phase only. Future backlog is not authorization.
- Preserve Me-Myself as an independent existing production application.

## Engineering
- Inspect current files, dependencies, lockfile and scripts before editing.
- Use strict TypeScript, modular boundaries, shared design tokens and reusable UI.
- Prefer minimal dependencies, local processing and lazy-load heavy modules.
- Add tests for important behavior; do not claim tests were run when they were not.
- Preserve unrelated user changes; keep commits and diffs reviewable.

## Security and privacy
- Use synthetic data; never put sensitive information or credentials in code,
  logs, screenshots, fixtures, remote AI prompts, CI output or source control.
- Do not upload local data automatically or add telemetry to private modules.
- Do not rely on client-side UI guards as the only authorization boundary.
- Verify public/private routes, alternate URLs, input sanitization and secrets.
- Require explicit approval for external data transfers, new paid resources,
  production deployments, domain changes and modifications to Me-Myself.
- If authentication is unavailable, allow only a labeled synthetic local demo;
  block real-data use and public private-workspace deployment.

## Design
- WILL OS: premium minimalist monochrome design, W I L L . wordmark.
- Responsive, accessible, keyboard navigable; honor reduced motion.
- Honest loading/empty/error/planned states. Never fabricate live data.

## Validation
- Run actual repository lint, typecheck, unit, build and applicable E2E commands.
- Report results, skipped checks, reasons, risks and known limitations.
- Update docs/ROADMAP.md and CHANGELOG.md based on verified work.

## Completion
- Summarize changes, affected files, tests, assumptions, blockers and next steps.
- Do not deploy or start another phase automatically.
```

### 14.3 Suggested execution sequence for the first Codex session

1. Inspect repository state and identify whether this is a blank project or an existing scaffold. Confirm available tooling and relevant repository instructions.
2. Copy this specification to `docs/MASTER_PLAN.md`. Draft the supporting docs and `AGENTS.md` using actual project conventions.
3. Define public/private deployment boundaries and the smallest secure authentication approach. Document unavailable credentials/configuration as blockers.
4. Establish build, lint, typecheck, test and format scripts; create shared styles and design tokens.
5. Implement the module registry, routing, layout shell and responsive navigation.
6. Build public identity launcher and private dashboard shell with synthetic content and clearly planned modules.
7. Add accessible settings/theme behavior and basic command/launcher interactions as appropriate for Phase 1.
8. Verify existing Me-Myself link without changing its deployment. If the URL cannot be verified, retain it as a configurable unverified link and report the limitation.
9. Test core functionality, accessibility and access control. Review privacy/security checklist.
10. Produce a local or approved protected preview, update docs and report results. Stop before Phase 2.

### 14.4 Required completion report format

```markdown
## Phase implemented
## Summary of delivered functionality
## Files created or modified
## Architecture and design decisions
## Commands and tests actually run
## Test results and evidence
## Security and privacy verification
## Known limitations and blockers
## Deferred backlog
## Deployment status (local / preview / production / not deployed)
## Recommended next step (requires owner approval)
```

## 15. Decisions, assumptions and open questions

### Decisions proposed by this plan (not irreversible)

- WILL OS is the flagship parent platform; Me-Myself remains an independent public application initially.
- Public and private areas should be separated, preferably by deployment origin for isolation.
- React + Vite is preferred for the new shell; it does not dictate Me-Myself's stack.
- Dark monochrome luxury design is the default proposed theme, with optional light/system theme.
- MYR and Asia/Kuala_Lumpur are proposed defaults for finance and scheduling.
- Local-first storage and processing are the default. D1/R2, AI APIs and cross-device sync are opt-in future capabilities.
- An eight-week phased roadmap is illustrative; actual pace depends on scope, testing and setup.
- Phase 1 is the only initial implementation scope. Planned modules should be honestly represented without prematurely adding backends.
- The extra detailed schema, route conventions, design tokens, threat model and acceptance criteria are proposed engineering elaborations of the earlier plan, subject to owner review.

### Open questions and blockers to resolve during implementation

| Question | When needed | Safe default |
|---|---|---|
| What is the actual Me-Myself repository, URL, framework and feature inventory? | Before source integration; verify URL during Phase 1 | External link only; no edits |
| Does Will already have a WILL OS repository or hosting configuration? | Phase 1 | New local scaffold only after inspecting available repo |
| Which domain/hostname and authentication setup is available? | Before real-data or private preview release | Synthetic local-only demo; no public private deployment |
| Is a custom domain desired? | Optional later | Existing/new Workers address; no purchase or DNS changes without approval |
| Which devices need access and must records sync? | Before sync implementation | Local-only, explicit backups |
| Is any company data allowed in a personal tool/device? | Before actual work-data use | Synthetic or personal data only |
| Which payroll calculation rules and year should be supported? | Phase 2 | Manual deductions until official rules verified |
| Which calendar, GitHub and AI accounts/scopes are approved? | Relevant later phase | Integration disabled until configured |
| Which financial/attachment records need encryption at rest? | Before sensitive persistence | No real sensitive persistence until storage and backup risks reviewed |
| Which AI provider and budget are approved? | Phase 6 or approved earlier experiment | No API calls or paid resource creation |

No existing repository, live site, account configuration, domain availability or deployment status was inspected or verified when creating this plan. The document is a comprehensive proposed blueprint, not a record of implemented functionality. External hosting limits, API pricing, payroll rules and framework/package versions must be verified when needed. The owner retains approval over deployment, data handling and scope changes.

---

**End of WILL OS Master Product & Engineering Plan.**

## V2 addendum · 13 December 2026

The full WILL_OS_V2_ENHANCEMENT_PLAN.md at repository root is incorporated here by reference. Its §§0–13 extend all original phases, including acceptance tests and release gates. Preserve the existing identity, public URLs, protected records and six checkpoints. Follow the ordered V2 stages in docs/ROADMAP.md and continue locally between stages. Explicit owner instructions take precedence. In particular §§6 and 10 supersede older session examples. Use a 24-hour absolute lifetime or 30 days only by opt-in, two hours idle, meaningful input only, fresh authorization for sensitive operations and revocable devices. Provide a native public launcher and a useful local Sanctuary, complete domain workflows, global controls, a private Codex Command Center, media and analytics. Ship local Level A independently. Gate real Codex calls on documented integration support, identity, isolation, consent and billing checks. Never authorize a live deployment, purchased service or transmission of personal data by inference. Record evidence and limitations at every checkpoint.
