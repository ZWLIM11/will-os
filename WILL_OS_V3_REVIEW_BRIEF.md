# WILL OS and Me-Myself | V3 review brief

**Snapshot · 14 December 2026 · Malaysia**

**Purpose** — Give GPT enough context to review the existing system, identify gaps and propose a realistic V3 roadmap. This is a description of the V2 ecosystem after the gallery release. The ideas at the end are open questions.

## 1. What I want GPT to do

Review this system as a product designer, software architect and privacy reviewer. I use it as a personal workspace and as the public home for my projects, photography and interests. I want a useful daily system with a coherent identity. I care about simple workflows, polished wording, mobile usability, privacy, reliability and low running costs.

1. Start with the five biggest problems or missed opportunities. For each, point to an existing workflow or limitation in this brief. Separate confirmed gaps from hypotheses that require user research or code inspection.
2. Rank a maximum of ten improvements by user value, effort, risk and ongoing cost. Mark each as **fix**, **extend**, **new** or **defer**. Identify duplicate functionality that could be simplified.
3. Pick three workflows for the first V3 release. Show the current steps, proposed steps, affected pages and data, failure cases and measurable acceptance tests. Include at least one change that makes the system easier to use without adding another module.
4. Propose a phased engineering plan with dependencies, migration and rollback steps, privacy checks, accessibility tests, and a definition of done. Identify what can ship on the existing stack and what would need a new service, authorization or budget.
5. End with what to leave alone, the first task a developer should take, and up to five questions that would materially change the plan.

Use this snapshot as the starting point. Do not assume access to the private app, local machine or repository. If you can browse, verify changing provider capabilities, costs and subscription eligibility against official sources. Call out unknowns. This is a planning review only. No account access, credentials, code execution, uploads, purchases, deployments or changes to live data are requested.

## 2. System at a glance

| Surface | What people use it for | How it runs |
|---|---|---|
| [WILL OS](https://will-os.limziwei2004.workers.dev/) | Public home and navigation across the ecosystem | Static, script-free public HTML and CSS served by a Cloudflare Worker |
| [The Sanctuary](https://will-os.limziwei2004.workers.dev/app) | One owner's private life, work, knowledge, creative and developer tools | Protected React application under the same WILL OS origin. Sign-in required |
| [Me-Myself](https://me-myself.limziwei2004.workers.dev/) | Public interactive portfolio with projects, photographs, books and games | Separate Cloudflare deployment and origin. Vanilla HTML, CSS and JavaScript |
| WILL OS Codex for Windows | Connect the signed-in Command Center to Codex on the owner's own PC | Locally installed tray companion that starts at Windows sign-in. Each model turn requires approval |

**The key distinction is where data lives.** A successful login on another device does not bring over the original browser's personal records. The hosted photo library is an exception. The Windows companion has its own machine-specific setup.

### Three existing workflows to keep in mind

- **Plan the day.** Open Overview, check tasks and renewals, capture a note or expense, then review the relevant module. The current workflow depends on the browser profile and on opening the app for alerts.
- **Publish a photograph.** Choose a file or private archive entry, review a resized copy, add public fields, save a cloud draft or confirm publication. Me-Myself reads the published feed when Photography opens. No Git push is needed per photo.
- **Ask Codex about code.** Choose a project, select specific source text, inspect the outgoing request and approve one turn on the Windows PC. Review the response and apply any changes separately.

## 3. Public experience

### WILL OS

Five main public routes exist. `/` is the home and launcher, `/me-myself` introduces the owner, `/portfolio` presents selected work, `/playground` leads to games and experiments, and `/gallery` presents illustrated lake studies and links to Photography.

The eight launcher destinations are Me, Myself & I., Portfolio, The Playground, Reading Room, The Gallery, Makan Mana, Gaming Room and The Sanctuary. Some go directly to Me-Myself. The owner entry goes through authentication. The **live photograph collection** is on [Me-Myself Photography](https://me-myself.limziwei2004.workers.dev/#photography). Treat the WILL OS gallery landing page and the live collection as different experiences.

### Me-Myself

| Area | Existing experience |
|---|---|
| `#home`, `#about`, `#contact` | Portrait introduction, education, Malaysia time, biography, skills, timeline, résumé and contact links |
| `#projects` and `/explore/` | Project filters, previews, detail dialogs, interest-based discovery and shortlisting |
| Case studies | [RIPPLE](https://me-myself.limziwei2004.workers.dev/projects/ripple/) for football tactics, [RecruitView](https://me-myself.limziwei2004.workers.dev/projects/interview/) for interview analysis and [Makan Mana](https://me-myself.limziwei2004.workers.dev/projects/makan-mana/) for food and travel |
| `#photography` | Categories, albums, selected image, thumbnail strip, captions, alt text and a lightbox with keyboard, swipe, pan and zoom controls. Empty themes remain available when there are no public photos |
| `#beyond`, `#playground` | Sports and hobbies, interactive K-means clustering and a reaction-time game |
| `#living-room`, `#books`, `#board-games`, `#steam` | Illustrated room navigation, reading lists and summaries, game shelves, details and links |
| Across chapters | Byte, a public portfolio guide with bounded local responses, chapter navigation, motion controls, responsive menus, keyboard interactions and a custom missing-page screen |

Byte is separate from the private Companion and from Codex. The public reading and gaming collections are curated separately from private entertainment records. Much of the public content remains maintained in code. Photography now has an owner publishing workflow.

### Shared visual language

WILL OS defines the theme. Keep the spaced **WILL.** wordmark, “My World. Redefined.”, editorial Georgia headings, system sans-serif controls, restrained colour, lake and portrait artwork, app switcher and appearance control. The four choices are **Obsidian, Ivory, Silver and System**. Older Dark and Light preferences are mapped to their equivalents.

The sites pass a theme name through navigation. They do not share a login. Retain visible focus, keyboard and Escape behaviour, reduced motion, accessible contrast and touch targets. Preserve the homepage regression checks for wide, short screens and scaled desktops. The original issue caused the name, introductory text, education and action buttons to collide.

## 4. Private workspace inventory

The registry contains **26 routes** including overview, category pages and settings. All paths below are relative to the WILL OS origin. A route can be functional with manual data even when a provider connection is simulated.

| Route | Current functionality and limitations |
|---|---|
| `/app` | Overview with today's tasks, overdue items, spending, learning, projects, renewals, weekly activity, favourite apps and quick access |
| `/app/life` | Launches the personal management tools |
| `/app/life/finance` | MYR ledger, income, spending, budgets, allowances, manual payroll deductions, EPF history, savings goals, emergency fund, assets, liabilities, net worth snapshots and monthly or annual reports. Recording a paid subscription logs an expense and advances the due date. No bank feed or statutory payroll engine |
| `/app/life/calendar` | Tasks, events, deadlines, goals, priorities, recurrence, completion, overdue and upcoming items. Google consent and event integration are simulated |
| `/app/life/fitness` | Gym and badminton sessions, goals, achievements, sets, reps, weight, duration, filters and trends |
| `/app/life/market` | Manually entered observations, sources, units, currencies and changes since the previous observation. No live quotes |
| `/app/life/media` | Movie, series, book and game lists. Manual progress in episodes, pages, hours or percent |
| `/app/life/inventory` | Possessions, warranties, receipts and links to private archive pictures |
| `/app/life/places` | Restaurants, sights, stays and visits. Manual coordinates and a local plot |
| `/app/life/analytics` | Monthly or yearly summaries across finance, learning, fitness, projects, milestones and tasks. Figures depend on recorded dates and completeness |
| `/app/life/planner` | Trips, outfits and decision comparisons using benefit and effort |
| `/app/work` | Launches spreadsheet, journal and career tools |
| `/app/work/data-studio` | Spreadsheet and pasted data import, column mapping, validation, cleaning, filtering, sorting, key comparison, append or merge previews, undo, reusable pipelines and CSV/XLSX export. Source rows are session-only |
| `/app/work/journal` | Completed work, learning, insights, blockers, plans and next steps. Editable daily, weekly and monthly reports with English or Chinese headings |
| `/app/work/career` | Skills matrix and timeline, education, courses, applications, experience, certifications and achievements. Selected résumé drafts exclude the compensation field |
| `/app/vault` | Markdown notes, internal links, backlinks, recent revision recovery, flashcards, learning sessions, bookmarks and documents |
| `/app/lab` | Launches developer and AI tools |
| `/app/lab/codex` | Project and task planning plus an in-page, approval-based Codex interface on a configured Windows PC. See section 6 |
| `/app/lab/developer` | JSON formatting and minification, regular expressions, SQL formatting, Base64 operations and snippets. The sample HTTP echo is restricted to local testing |
| `/app/lab/projects` | Manually maintained projects and links, limited same-origin site checks while the tab is visible. No GitHub or Cloudflare account sync |
| `/app/lab/ai` | Prompt templates, local text extraction, study questions, workflows and response comparison. Optional browser AI requires a ready local model. Provider costs and budgets are simulated |
| `/app/archive` | Private photos, documents, memories, time capsules and milestones, with year, tag and title filters. Links to the gallery and creative tools |
| `/app/archive/gallery` | Hosted photo manager for drafts, publication, editing, image replacement, ordering, unpublishing and deletion. See section 5 |
| `/app/archive/creative` | Local 9:16 story collages with up to six images, square highlight covers, resize and PNG, JPEG or WebP export |
| `/app/companion` | Opt-in local assistant with appearance and personality controls. Permission-scoped commands, navigation, confirmed task creation, daily and weekly briefings and annual Wrapped |
| `/app/settings` | Appearance, time zone, report language, compact tables, motion, profiles, visibility, privacy, account and device controls, encrypted backup and transfer |

### Shared workspace controls

- Ctrl/Cmd + K opens the command palette. Private record search is opt-in. Coding records are excluded from general search and Companion access.
- Quick capture supports tasks, notes, expenses and journal entries. Task and note drafts can be recovered when enabled. Recent captures support undo.
- Personal, Professional and Developer profiles change layout, pins and visibility. All three profiles belong to the same owner.
- In-app alerts cover tasks, subscription renewals, warranty dates, backup reminders and coding work. There is no always-running push service.
- Default time zone is Asia/Kuala_Lumpur. Report language settings do not translate the whole application.

## 5. Gallery Manager and public photography

[Gallery Manager](https://will-os.limziwei2004.workers.dev/app/archive/gallery) is the first direct publishing path from the private workspace to Me-Myself. Use it as a concrete example if proposing other publishing features.

- **Intake.** Select one JPEG, PNG or WebP up to 20 MB and 60 megapixels, or choose a local archive photo. The browser prepares a JPEG up to 2,400 px and 1.5 MB, plus a thumbnail up to 400 px and 90 KB. Transparent areas become white. Camera metadata, original filenames and private tags are excluded. The image itself can still reveal people and places.
- **Review.** Title and descriptive alt text are required. Caption is optional. City and Street populate City & street, Nature and Travel populate Further afield, and Food populates Everyday details.
- **Storage.** Saving a draft uploads the processed copy to private Cloudflare storage. The application limit is 100 photos including drafts. Local workspace backups exclude this library. Keep original files separately.
- **Publication.** The owner confirms what becomes public. The first published item leads the collection. Reorder, edit, replace, unpublish or delete a copy without changing the local archive. Replacing the image changes its URL. Unpublishing blocks subsequent public image and thumbnail reads. Copies already downloaded by visitors cannot be recalled.
- **Access.** Owner operations use the hosted session, same-origin write checks and catalogue revisions to reject stale edits. Publishing and deletion require recent verification. Me-Myself reads the public catalogue without credentials and loads published images on demand. The public viewer offers retry on failure. Other builds provide local preview only.

## 6. What “AI” and “Codex” mean here

There are four distinct experiences. Byte guides public visitors. Companion handles limited private commands on the device. AI Studio handles local or simulated text workflows. Only the **Codex Command Center** has a dedicated path to the owner's existing ChatGPT-authenticated Codex runtime.

### Command Center capabilities

- **Manual project management** works without a model. It includes project profiles, task states, prompt templates, selected progress document imports, release evidence, blockers and optional local audit events. A project name or GitHub link grants no repository access.
- **Integrated execution** uses a Windows tray companion on the same PC as the browser. It starts at Windows sign-in. The user must be signed in to WILL OS and eligible to use Codex through their ChatGPT account. Browser permission for local network access may be needed. The companion installation is independent of the website deployment.
- **Review and approval** cover the prompt, project and branch labels, and up to four selected UTF-8 source files totalling 24 KB. Users edit copies and review the outgoing text before approving each turn. Selected text goes to OpenAI for processing. Earlier turns may supply context. The Worker issues scoped grants. It does not host a remote shell.
- **Result handling** includes streamed responses, follow-up, stop requests, change previews, copying and manual transcript export. The export is plaintext. The hosted site does not automatically save live transcripts. The official desktop application's history is separate.
- **Limits** include no unattended tasks, original file edits, arbitrary shell access, commits or deployments by this integration. A phone cannot operate another PC's installed companion. There is a separate manual local launcher. The current design blocks paid API fallback. Plan eligibility and remaining usage must be checked at run time.

The release notes record two approved real turns on disposable synthetic projects through the earlier local runner. The integrated page was tested with a simulated provider. Real follow-up, interruption and the full signed-in end-to-end experience still need separate validation. Previous test approvals do not authorize another real turn.

## 7. Architecture, privacy and recovery

| Data or code | Current location | Important consequence for V3 |
|---|---|---|
| Public WILL OS pages | Pre-rendered static assets with scripts disabled | Public and private WILL OS share an origin. Adding public JavaScript could expose browser-local data. Reassess isolation first |
| Private app | Authenticated Worker routes and protected application assets | Guard direct links, data, scripts and assets server-side. Hosted access requires a network connection |
| Owner identity | Cloudflare SQLite-backed Durable Object named `OwnerAccount` | Stores authentication and session state. Preserve the existing owner on upgrades |
| Personal records | Dexie over IndexedDB in the current browser profile and origin | **Records remain unencrypted in the browser after logout.** Masking hides previews. It does not protect a compromised profile or device |
| Preferences and drafts | Local storage and optional session storage | Preferences and transient drafts are outside the encrypted record transfer |
| Spreadsheet work | Browser memory and workers | Template definitions and operations can persist. Source rows do not persist with the template |
| Gallery | Separate SQLite-backed Durable Object named `PhotoLibrary` | Private drafts and published derivatives are hosted. Publication state controls read access. No account data is stored in the gallery |
| Codex | Local planning records, Windows companion and approved provider requests | Review each transmission. Keep credentials and unrelated workspace data out of prompts |

**Authentication.** The connected site has single-owner password sign-in with one-time activation. Server-checked sessions use secure, HTTP-only, strict same-site cookies. The default absolute session limit is 24 hours. Remembering a trusted device extends the maximum to 30 days. Both are subject to a two-hour inactivity limit. There are expiry warnings, session rotation, device revocation, password change and cross-tab locking. The current connected site has no MFA or self-service password reset. A separate access-controlled deployment option exists in the codebase.

**Backup and transfer.** Settings supports encrypted exports, verification and selective manual merge with conflict review. The documented version 1 format uses PBKDF2-SHA256 and AES-256-GCM. The documented limits are 30,000 records and 50 MB of clear JSON. **Restore replaces all local records, even when the backup contains only selected categories.** Merge is a separate operation. There is no automatic background sync or hosted backup of the whole workspace. Demo offline caching is separate from the signed-in site.

**Implementation.** WILL OS uses React, strict TypeScript, Vite, React Router, Dexie, Zod and Cloudflare Workers. Modules load lazily. A typed registry defines routes and groups. Me-Myself uses static HTML, CSS and JavaScript with a Node build for project pages. Shared design files are mirrored between repositories. Both production branches deploy through Cloudflare. Public assets must stay separate from protected bundles.

## 8. What was tested and what remains uncertain

This snapshot uses repository source and the release records below. These results come from the **recorded gallery release checks**.

- WILL OS recorded passing lint, type checks, security scans, builds, 30 unit tests, 37 browser tests, two Worker packaging dry runs and a dependency audit with zero reported vulnerabilities at that checkpoint.
- Disposable local Worker tests covered owner authentication, private drafts, invalid images, cancelled publication, published metadata, archive selection, image replacement, stale edits, ordering, unpublishing and deletion. The live checks used no owner credentials or test uploads.
- Me-Myself recorded 13 homepage viewport checks, four themes, navigation, gestures, albums, caption escaping, viewer keyboard controls, retry and removal. Live checks verified the public feed at 390 and 1,440 px and cross-site theme navigation at 390, 820 and 1,440 px.
- The original six-phase tracker records **33 of 39 checklist items verified locally**. That count predates later additions. It is not a completion percentage for V2 or V3. Reconcile the historical preview and authentication gates against newer release evidence.
- Open validation includes physical phones, screen readers, non-Chromium browsers, production load and quota behaviour, owner-device restore rehearsal, real signed-in publishing and full Windows companion acceptance.
- Live Google Calendar consent, automatic cross-device sync, live market feeds, account-backed GitHub and Cloudflare project sync, paid model APIs and unattended notifications are outside the current implementation. Browser AI depends on a compatible installed model.

## 9. V3 questions worth investigating

These are candidate priorities for GPT to challenge. They are not approved implementation requirements.

| Question | What a useful proposal should demonstrate |
|---|---|
| How can I recover after losing a device or clearing browser storage? | Map which records would be lost. Compare encrypted backup reminders, safer restore previews and optional selective sync. Include recovery and migration tests |
| Can daily use require fewer steps? | Trace capture → task → work journal → weekly report. Identify repeated entry, disconnected records and opportunities for useful defaults |
| How should the private workspace evolve before real sensitive data is added? | Compare stronger sign-in, origin separation, device-local encryption, key recovery and their usability costs |
| What would make publishing easier? | Evaluate multi-photo intake, accessible bulk metadata review, album curation, backup of hosted copies and mobile editing without weakening publication consent |
| How can coding help become more useful within existing permissions? | Improve connection diagnostics, context selection, reviewable output and approval clarity. Separate subscription-supported options from anything requiring new billing or write access |
| Which parts of the public sites deserve consolidation? | Compare duplicate navigation and content across the two origins. Preserve Me-Myself's working routes, identity, interactions and the script-free WILL OS boundary |

### Constraints for any future work

- Continue from the existing implementation. Preserve working modules, URLs, accessibility, visual identity, private records and authentication. Plan reversible migrations.
- Prefer local processing and existing subscriptions where eligible. Disclose usage limits and new costs. Require explicit approval for paid services, live integrations, destructive changes and production deployment.
- Never request passwords, activation codes, tokens, backups, raw private records, employer data or a live account session for the review. Use synthetic fixtures.
- Keep financial, journal, spreadsheet, private gallery and coding data separated by default. Specify what crosses each boundary, when, for what purpose and with whose consent.
- Keep future work traceable through `AGENTS.md`, `PROGRESS.md`, `CHANGELOG.md`, the roadmap, meaningful commits and tests. Distinguish code written, locally tested, deployed and owner-accepted.

## 10. Source map for a deeper review

The brief is usable on its own. If repository access is available, use the linked revisions to verify details. Earlier planning documents describe intended scope and some older notes predate the gallery or Codex integration. Prefer current code and the newest dated release evidence when they disagree.

| Reference | Where to look |
|---|---|
| [WILL OS production source](https://github.com/ZWLIM11/will-os/tree/ccb0e44f4b4085e71c9acc535f43ff886b9d21c3) | `src/app/registry.ts`, `src/Workspace.tsx`, `src/modules/`, `src/database/`, `src/public.tsx`, `server/`, `design/`, `tests/` |
| [WILL OS release evidence](https://github.com/ZWLIM11/will-os/blob/78e7e675776d6af523e3dfd651fdfd166253144b/PROGRESS.md) | Newest release notes, validation results and remaining gates. See also `docs/GALLERY.md`, `docs/CODEX_INTEGRATION.md`, `docs/SANCTUARY.md` and `docs/SECURITY.md` |
| [Master plan](https://github.com/ZWLIM11/will-os/blob/ccb0e44f4b4085e71c9acc535f43ff886b9d21c3/WILL_OS_MASTER_PLAN.md) and [V2 extension](https://github.com/ZWLIM11/will-os/blob/ccb0e44f4b4085e71c9acc535f43ff886b9d21c3/WILL_OS_V2_ENHANCEMENT_PLAN.md) | Original intent, priorities, six development phases and design requirements |
| [Me-Myself production source](https://github.com/ZWLIM11/me_myself/tree/29c2ee014356c58ddb155fc5e01605c749ce0e5d) | `dist/index.html`, `dist/ecosystem.css`, `dist/gallery-feed.js`, `dist/collections.js`, `dist/additions.js`, `scripts/test-ecosystem.mjs` |
| [Me-Myself release evidence](https://github.com/ZWLIM11/me_myself/blob/495932ac0664e03119ec5279cd6eb2060e26e00f/PROGRESS.md) | Public navigation, portfolio, accessibility, viewer and production integration results |
