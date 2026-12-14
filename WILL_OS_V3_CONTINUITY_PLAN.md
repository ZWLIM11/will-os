# WILL OS V3 — Continuity

**Complete product, engineering, privacy and implementation specification for Codex**
Baseline: V2 gallery release, 14 December 2026 (Asia/Kuala_Lumpur)
Status: Proposed implementation roadmap; not evidence of completed V3 work
Product identity: **W I L L . — My World. Redefined.**
Release theme: **Less friction. Greater control. Nothing important lost.**

---

## 0. Codex execution instructions — read first

Continue the existing WILL OS and Me-Myself ecosystem. This document consolidates the entire V3 product review and is an extension of the original master plan and V2 enhancement plan. It is not an instruction to restart, replace working features, or implement every speculative feature immediately.

### Sources of truth

- `WILL_OS_MASTER_PLAN.md`: original product vision and architecture.
- `WILL_OS_V2_ENHANCEMENT_PLAN.md`: V2 requirements.
- `WILL_OS_V3_REVIEW_BRIEF.md`: dated description of the actual V2 ecosystem and release evidence.
- `WILL_OS_V3_CONTINUITY_PLAN.md`: this V3 review, proposed priorities, requirements and acceptance criteria.
- `AGENTS.md`: persistent coding and safety instructions.
- `PROGRESS.md`: exact implementation state, tests, blockers and next actions.
- `CHANGELOG.md`: release history.
- Existing source code, package lockfiles, current tests, architecture/security documentation and newest verified release evidence: authoritative for actual implemented behaviour.

If the older plans describe functionality that has since changed, inspect the actual code and latest evidence. Preserve the product intent while documenting the discrepancy. Do not treat old descriptions or planned features as implemented reality. This document's V3 safety gates and implementation sequence supersede conflicting earlier instructions to develop everything at once. Never remove existing valid safety restrictions.

### Repositories and deployments

| Application | Repository | Deployment |
|---|---|---|
| WILL OS | https://github.com/ZWLIM11/will-os | https://will-os.limziwei2004.workers.dev/ |
| The Sanctuary | Same WILL OS repository | https://will-os.limziwei2004.workers.dev/app |
| Me-Myself | https://github.com/ZWLIM11/me_myself | https://me-myself.limziwei2004.workers.dev/ |
| Codex for Windows | Existing companion implementation in the WILL OS ecosystem | Owner's configured Windows PC |

Snapshot references (inspect newer revisions if available):

- WILL OS source: https://github.com/ZWLIM11/will-os/tree/ccb0e44f4b4085e71c9acc535f43ff886b9d21c3
- WILL OS release evidence: https://github.com/ZWLIM11/will-os/blob/78e7e675776d6af523e3dfd651fdfd166253144b/PROGRESS.md
- Me-Myself source: https://github.com/ZWLIM11/me_myself/tree/29c2ee014356c58ddb155fc5e01605c749ce0e5d
- Me-Myself release evidence: https://github.com/ZWLIM11/me_myself/blob/495932ac0664e03119ec5279cd6eb2060e26e00f/PROGRESS.md

### Mandatory work rules

1. Audit the current repository, branch, working tree, relevant files, migrations, tests and release evidence before editing. Preserve unrelated changes. Do not reset, force-push or delete owner data.
2. Work in small, reversible increments on feature branches where appropriate. Follow the existing framework, package manager and deployment tooling; do not introduce unnecessary migrations or dependencies.
3. Start with recovery and backup safety. Complete the feasible V3.0 work sequentially, with tests and checkpoints. Continue to independent approved tasks when a feature is blocked. Do not bypass external approval gates simply to advance a phase.
4. Use synthetic fixtures, disposable local environments and mocked providers for development. Never ask for or use actual owner credentials, activation codes, private backups, employer records or live account sessions for testing.
5. No paid services, real provider calls, new account authorizations, sensitive-data uploads, destructive changes, production deployment or live Codex turns without explicit approval. Preserve the existing prohibition on paid API fallback and unattended coding.
6. Never silently weaken authentication, isolation, publication confirmation, source selection, or data handling rules.
7. Verify lint, type checking, unit/integration/browser tests, accessibility and build/packaging checks appropriate to each change. Report commands and actual results, including failures and skipped tests.
8. Maintain documentation and checkpoint commits throughout work, not only at the end. Keep `AGENTS.md`, `PROGRESS.md`, `CHANGELOG.md`, the master plan and a dedicated V3 roadmap accurate.
9. Distinguish proposed, implemented, locally tested, deployed, and owner-accepted status. Simulated provider results are not live integration evidence.
10. If usage or context limits interrupt development, preserve recoverable state, record the exact next action, and resume from the repository rather than rebuilding.

### Scope and decisions

V3.0 targets no additional recurring cost (RM 0), subject to existing service allowances. Proposed settings, priorities, thresholds, batch size and release gates below are design defaults to validate, not facts about the current code. V3.1 and V3.2+ contain research and gated extensions; implement only after prerequisites and required owner decisions are satisfied.

The five preference questions at the end of this document remain unanswered. The owner explored a selective-sync concept with all eight eligible categories selected and spreadsheet source data excluded. Treat this as a provisional interface preference, NOT approval to enable sync, upload records, authorize an account or incur costs. Design for independent opt-in per category and default sensitive categories to off until explicitly authorized.

---

## 1. Product direction and current baseline

V1 established the ecosystem. V2 expanded and connected the applications. V3 is about continuity: never lose important records, never enter the same information unnecessarily, and never expose private data unintentionally.

The ecosystem already contains 26 private routes (including overview, category launchers and settings), two connected websites, four appearance modes, a hosted photography publishing pipeline and a Windows-based Codex companion. Do not misrepresent these counts as a V3 completion percentage.

### Application roles

- **WILL OS:** public, static, script-free launcher and editorial home. Keep the current public/private boundary.
- **The Sanctuary:** authenticated single-owner workspace for life, work, knowledge, creative and development tools. Most records remain local to the browser profile and origin.
- **Me-Myself:** public interactive portfolio, photography, books, games, projects and personal interests; independently deployed vanilla HTML/CSS/JS site.
- **WILL OS Codex for Windows:** locally installed companion, starts at Windows sign-in, supports explicitly approved turns on the configured PC. Do not treat it as a hosted remote shell.

### Preserve the V2 visual identity

Keep the spaced WILL. wordmark, tagline, editorial Georgia headings, system sans-serif controls, restrained colours, existing lake and portrait art, app switcher, and Obsidian, Ivory, Silver and System themes. Preserve legacy Dark/Light migration. Keep the portfolio expressive and cinematic; keep the private workspace practical and readable. Do not redesign everything to introduce V3.

Keep focus indicators, keyboard and Escape behaviour, reduced-motion support, contrast, touch targets, and homepage checks for wide/short/scaled desktop layouts. In particular, do not reintroduce the historical collision of the name, introduction, education and action buttons.

### Current routes and functionality to preserve

| Area | Existing experience and important boundary |
|---|---|
| `/`, `/me-myself`, `/portfolio`, `/playground`, `/gallery` | Public WILL OS launcher and illustrated landing pages. The gallery landing is not the actual live photo collection. |
| Me-Myself chapters | Home, About, Contact, Projects, Explore, Photography, Beyond, Playground, Living Room, Books, Board Games, Steam; existing links, gestures and animations. |
| Me-Myself projects | RIPPLE, RecruitView, Makan Mana, project case studies and existing project previews. |
| `/app`, `/app/life` | Overview, tasks, overdue items, spending, renewals, learning, projects, favourites and quick access. |
| `/app/life/finance` | MYR ledger, budgets, payroll deductions entered manually, EPF history, savings, assets, liabilities, net worth, subscription expense recording and reports. No bank feed or statutory payroll engine. |
| `/app/life/calendar` | Tasks, events, deadlines, goals, recurrence and priorities. Google integration currently simulated. |
| `/app/life/fitness` | Gym, badminton, goals, records and trends. |
| `/app/life/market` | Manual market observations; no live quotes. |
| `/app/life/media` | Personal book, movie, series and game lists; manual progress. |
| `/app/life/inventory`, `/app/life/places`, `/app/life/planner` | Possessions, warranties, receipts, place visits, local coordinates, trips, outfits and decision comparisons. |
| `/app/life/analytics` | Monthly/yearly summaries across modules; dependent on recorded dates and completeness. |
| `/app/work`, `/app/work/data-studio` | Spreadsheet import, mapping, validation, comparison, merge, pipelines, undo, CSV/XLSX export. Source rows session-only. |
| `/app/work/journal` | Work, learning, insights, blockers, plans; editable daily/weekly/monthly reports with English/Chinese headings. |
| `/app/work/career` | Skills, timeline, education, courses, applications, experience, certifications and resume drafting. Selected resume drafts exclude compensation. |
| `/app/vault` | Markdown notes, links, backlinks, recovery, flashcards, learning, bookmarks, documents. |
| `/app/lab`, `/app/lab/codex` | Projects, tasks, selected source and explicit per-turn approval. |
| `/app/lab/developer`, `/app/lab/projects`, `/app/lab/ai` | Utilities, snippets, manual project records, limited site checks, prompts and local/simulated AI workflows. No account-backed project sync; provider costs simulated. |
| `/app/archive`, `/app/archive/gallery`, `/app/archive/creative` | Private memories/files, hosted photo publishing and local collage/highlight/resize tools. |
| `/app/companion` | Opt-in private assistant with scoped commands, briefings and Wrapped. Separate from public Byte and Codex. |
| `/app/settings` | Appearance, time zone, report language, privacy, profiles, account/devices, encrypted transfer and backups. |

Keep command palette, private-search opt-in, quick capture, recovery/undo, favourite apps, workspace profiles, privacy/focus controls and in-app alerts. Coding records remain excluded from general search and Companion. No always-running push service currently exists. Preferences and drafts are distinct from encrypted record transfers. Default timezone remains Asia/Kuala_Lumpur; report-language setting does not translate the entire app.

## 2. Five biggest gaps or missed opportunities

| Priority | Problem | Confirmed from V2 brief | Hypothesis / further validation | Recommended response |
|---|---|---|---|---|
| 1 | Data loss and recovery | Browser-profile records do not follow login; restoring a partial backup replaces all local records. Hosted gallery excluded from record backup. | Frequency of backup use, record volumes and owner recovery needs. | Make merge safe and recovery inspectable; rehearse recovery before sync. |
| 2 | Authentication is not data encryption | Local records remain unencrypted after logout. Connected site lacks MFA and self-service reset; public/private WILL OS share origin. | Threat model, desired protection, recovery tolerance, feasibility of encrypted query paths. | Preserve session convenience while hardening identity, evaluating isolation and local encryption. |
| 3 | Modules may operate too independently | Tasks, capture, journal, learning and reports already exist. | Repeated entry and navigational friction are plausible, not measured. Inspect actual workflow before refactoring. | Connect existing modules, use stable references and common calculations. |
| 4 | Codex reliability | Earlier runner had approved real synthetic turns; integrated page tested with simulation. Full signed-in flow, interruption and follow-up still need acceptance. | Which connection stage fails most frequently on owner device. | Add diagnostic clarity and robust state handling; no permission expansion. |
| 5 | Publishing and public navigation | Single-photo intake, separate hosted library, much other content maintained in code. | Bulk publishing frequency and need for fewer intermediate pages. | Improve existing Gallery Manager and app navigation, not another CMS. |

## 3. Prioritization and consolidation

Qualitative estimates only; no measured usage, engineering effort or account billing available. Risk denotes implementation/data/privacy risk, not whether the feature is desirable.

| Rank | Improvement | Type | User value | Effort | Risk | Ongoing incremental cost |
|---:|---|---|---|---|---|---|
| 1 | Safe backup, restore and recovery | Fix | Very high | Medium | High | None expected |
| 2 | Connected daily workflow | Extend | Very high | Medium | Medium | None expected |
| 3 | Authentication and privacy hardening | Fix | Very high | High | High | None initially |
| 4 | Mobile usability and accessibility | Fix | High | Medium | Low | None expected |
| 5 | Codex reliability and diagnostics | Fix | High | Medium | Medium | Existing eligible usage limits |
| 6 | Multi-photo publishing and gallery recovery | Extend | High | Medium | Medium | Quota-dependent |
| 7 | Simplified ecosystem navigation | Fix | High | Low | Low | None expected |
| 8 | Real Google Calendar integration | New | High | Medium | Medium | Quota-dependent |
| 9 | Selective encrypted device synchronization | New | High | Very high | High | Possible recurring cost |
| 10 | Autonomous agents and live market feeds | Defer | Medium | High | High | Possible recurring cost |

### Avoid duplication

- Calendar, task capture and journal: a common daily flow, with references instead of automatic copies.
- Overview, Companion and Analytics: share deterministic summary calculations while enforcing the existing permission scopes. No coding data in general summaries.
- Developer projects and Codex profiles: common non-sensitive project references where appropriate, but separate coding context, transcripts and permissions.
- AI Studio and Codex prompts: reuse non-sensitive template infrastructure only; never automatically share transcripts or sources.
- Public WILL OS gallery and Me-Myself Photography: retain the distinction between illustrated landing and live photos. Make labels and destinations unambiguous.
- Private entertainment and public book/game collections: maintain separate records; any future publishing requires an intentional selection/review step.
- Quick capture and module forms: reuse validation, defaults and editing patterns; preserve standalone routes.
- Do not claim existing implementation duplication without inspecting the code. Remove duplication only where tests and actual usage justify it.

---

## 4. V3.0 workflow A — Start and finish the day

### Objective

Make Overview a daily command center that genuinely reduces repeated entry without introducing another module. Improve the existing task, journal and report workflows before adding new features.

**Current flow:** Overview → Calendar / Quick Capture → relevant module → Journal → weekly/monthly report. The exact frequency and number of user actions have not been measured.

**Proposed flow:** Overview → capture or complete an activity → optionally include it in today's journal → preview/edit daily report → aggregate approved entries into weekly/monthly reports.

### Interface requirements

- Header: existing branding, current local date, settings and in-app alerts.
- Daily summary: priorities, upcoming events/deadlines and today's spending (respect privacy masking; keep finance out of work reports).
- Priority list: accessible completion, edit, undo and route to original task. Show meaningful empty states and overdue status in words, not colour alone.
- Quick actions: Task, Expense, Note, Journal. Reuse existing capture UI and form validation. Minimize steps and preserve drafts on cancellation, expiry or navigation according to existing draft settings.
- End-of-day section: review completed tasks, selected learning and explicitly chosen work notes. Preview 日结 or English daily report; no automatic sharing.
- Weekly/monthly review: select date range, inspect source entries and edit output. Preserve report languages and manual free-text entries.
- Use existing dashboard components, semantic theme tokens and responsive layout. No fictitious hardcoded production metrics. All illustrative examples use synthetic records.

### Pages and data

| Item | Requirement |
|---|---|
| Pages | `/app`, `/app/life/calendar`, `/app/work/journal`, `/app/vault`, `/app/life/analytics`; Companion summaries only through authorized shared calculations |
| Records | Existing tasks, journal entries, selected learning records and their dates |
| Relationships | Stable IDs and optional references to source task/learning record; audit existing schema first |
| Inclusion | Explicit per-entry inclusion and editable text; no automatic inclusion of every completed activity |
| Historical content | Preserve user-edited reports and prior journal text; define snapshot versus live-reference semantics |
| Privacy | Exclude personal expenses, confidential spreadsheet source rows, private gallery records and coding records by default from work reports |
| Cost | Existing local application; no provider required |

### Failure cases

- Task edited or deleted after inclusion: retain historical approved text, mark missing source or offer explicit refresh; never silently rewrite a journal.
- Duplicate clicks, retries or repeated task completion: idempotent inclusion per source and intended reporting period.
- Recurring task instances: distinguish occurrence IDs and dates; do not collapse distinct occurrences.
- Date/time boundaries: use Asia/Kuala_Lumpur default or configured timezone, not UTC day truncation; define inclusive/exclusive boundaries consistently.
- Cancelled generation: zero record writes; preview must be safe and reversible.
- Invalid entries or storage quota errors: clear feedback, preserve valid drafts, offer retry without duplicates.
- Cross-tab edits: detect conflicting revisions where supported and avoid silent overwrites.

### Acceptance criteria

- [ ] Capture a task or note from Overview in at most three interactions excluding typing (document the counting convention and test keyboard and touch).
- [ ] Completing the same task twice does not create duplicate journal entries.
- [ ] A user can preview daily report text from selected existing records without retyping them.
- [ ] Manual edits survive save/reopen and are not overwritten by source changes.
- [ ] Weekly and monthly figures reconcile to selected records, dates and Malaysia timezone; test midnight, month/year boundaries and recurrence.
- [ ] Cancelling preview changes no records; undo operates on intended capture only.
- [ ] English and Chinese report headings work; text is escaped correctly in rendered/exported reports.
- [ ] Work reports do not include finance, coding, private archive or session-only spreadsheet rows unless separately permitted by an explicit future feature.
- [ ] Empty, loading, error, mobile and keyboard states pass regression tests.
- [ ] Existing routes, record exports, analytics and Companion permissions remain functional.

## 5. V3.0 workflow B — Recover the workspace on another device

### Objective and first engineering priority

The V2 brief documents a potentially destructive behaviour: restore replaces all local records even when the backup contains only selected categories. Fix this before introducing synchronization or data encryption migrations.

**Current flow:** Settings → encrypted export → manual file transfer → restore or merge.

**Proposed flow:** Settings → Recovery → inspect coverage → verify backup → preview differences → selective merge by default OR explicitly choose full replacement → verify result and report outcome.

### Recovery Center (inside Settings, not a new standalone system)

- Show local device/profile status and what is actually stored on this browser.
- Inventory each record category, export inclusion/exclusion, last successful backup and last verified recovery (do not invent timestamps).
- Explain that logging in elsewhere does not transfer local records. Show understandable warnings for browser clearing, device loss and unsupported storage.
- Provide encrypted export, verification and selective import; keep passphrase handling local and never log it.
- Preview backup schema version, creation time, coverage, record counts and limits after successful authentication/decryption. Treat manifest contents as untrusted until verified.
- Preview additions, updates, conflicts, skipped records, deletions and destructive effects per category. Clearly separate non-destructive merge from full replacement.
- Default to merge; for explicit full replacement, show every category affected, including categories absent from the input. Require a deliberate confirmation and a verified pre-change recovery checkpoint before destructive replacement. Do not label a partial backup as a complete recovery image.
- Offer conflict choices (keep local, take imported, safe duplicate with new identity where supported), with stable IDs and relationship preservation; no ambiguous silent overwrite.
- Display result summary, verification and retry guidance. Provide a useful backup reminder in Overview based on real backup metadata.

### Data coverage and loss scenarios

| Data | Current location | Recovery approach |
|---|---|---|
| Owner identity/sessions | Hosted OwnerAccount Durable Object | Existing account remains hosted; secure access/recovery mechanism needed. Never export password/session secrets in workspace backup. |
| Finance, tasks, notes, journals, learning, other personal records | IndexedDB/Dexie in browser profile/origin | Verified encrypted record backup or future authorized sync |
| Preferences and transient drafts | Local/session storage | Currently outside record transfer; document exclusions; selectively include supported non-sensitive settings in a versioned future format |
| Spreadsheet source rows | Browser memory/workers | Not persisted; never add to backup or sync by default; retain templates only as supported |
| Private archive originals | Local browser/archive and/or owner's separately retained originals | Verify supported coverage and size; preserve original files separately |
| Gallery drafts and public derivatives | Hosted PhotoLibrary Durable Object | Separate export/recovery plan; not in local backup |
| Codex planning records | Local workspace | Applicable encrypted backup coverage, subject to separate coding permissions |
| Live Codex transcripts | Not automatically saved by hosted app | Prior explicit plaintext transcript export or separately retained provider history, not guaranteed recoverable |
| Windows companion | Configured PC | Reinstall and reauthorize on replacement device; do not clone credentials |

### Format, schema and transaction requirements

- Preserve existing version 1 reader and documented PBKDF2-SHA256/AES-256-GCM format, including 30,000 record and 50 MB clear JSON limits, until a deliberate tested version migration.
- Inspect current KDF parameters, salts/nonces, authentication and schema validation rather than assume they are sufficient. Use established platform cryptography; never invent crypto.
- Verify size and record limits, schema/type validity, references, authenticated encryption and supported version before writes. Untrusted imported text must not execute as markup/script.
- Keep any new manifest version explicit, authenticated and backwards-compatible where feasible. Do not claim new files are readable by older code unless tested.
- Prefer transactional imports with a non-destructive preflight. If atomicity across all stores is unavailable, use staging, checkpoint and verified recovery procedures; document interruption semantics.
- Avoid writing decrypted temporary files or persistent keys alongside ciphertext. Do not log decrypted content, passphrases, records or backup contents.
- Preserve legacy records and IDs on additive migrations; explicitly test unsupported older/newer versions. Handle storage constraints before initiating destructive operations.

### Failure cases and acceptance tests

- [ ] Finance-only merge leaves existing notes, tasks and archive records unchanged.
- [ ] Incorrect passphrase, tampered/truncated backup, malformed JSON, unsupported schema and exceeded limits cause zero writes to existing records.
- [ ] A full replacement displays its actual affected categories and requires explicit confirmation; cancellation causes zero writes.
- [ ] Verify imported IDs, relationship integrity, counts and record content after restore.
- [ ] Conflicts receive a reviewable resolution; repeating the same merge does not duplicate records.
- [ ] Simulated quota failure, browser/tab interruption, transaction failure and migration interruption preserve existing records or allow verified recovery without silent loss.
- [ ] Synthetic full recovery in a fresh browser profile reproduces all supported records and relationships, including old-format fixtures.
- [ ] Backup/export exclusions are clearly stated, including PhotoLibrary, preferences/drafts and source spreadsheet rows as applicable.
- [ ] Invalid/untrusted backup data never triggers network calls, script execution or credentials disclosure.
- [ ] Recovery interface accessible on mobile, keyboard and screen reader; no colour-only status.
- [ ] Write a separate PhotoLibrary recovery design and test plan (see workflow C); never imply original photos can be reconstructed from derivatives.

### Operational guidance

Encourage the owner to keep at least one separately stored verified encrypted backup and original photos. Reminders are in-app unless another approved notification mechanism exists. Do not promise unattended backups or system notifications when the app is closed. An application rollback does not restore database records; retain a tested data recovery path.

## 6. V3.0 workflow C — Publish and manage photographs

### Objective

Extend the existing Gallery Manager without changing its trust model or replacing the live Me-Myself collection. Keep the public WILL OS illustrated gallery landing distinct from the live photography collection at `https://me-myself.limziwei2004.workers.dev/#photography`.

**Current flow:** Select one file or local archive photo → browser resize → review metadata → save hosted draft → confirm publication → Me-Myself reads the published feed on demand.

**Proposed flow:** Select multiple files/archive entries → bounded local processing queue → review each image and metadata → choose category/album and order → explicitly confirm hosted draft uploads → select drafts → preview public content → confirm publication → verify feed result.

### Batch intake and review

- Start with a proposed maximum of **10 photos per batch**; test memory use on mobile and adjust if necessary. Do not increase the 100-photo catalogue cap for V3.0.
- Preserve existing JPEG, PNG and WebP input validation: up to 20 MB and 60 megapixels per input. Inspect actual implementation and handle decoder failures, misleading file extensions, malformed images and unsupported formats safely.
- Prepare JPEG derivative up to 2,400 px / 1.5 MB and thumbnail up to 400 px / 90 KB. Preserve current interpretation of dimensions and transparency (white background); use bounded concurrency rather than decoding all originals at once.
- Remove metadata, original filenames, private tags and camera information from uploaded derivatives; do not automatically upload originals. Explicitly warn that visible faces, addresses and places may still identify someone.
- Require a title and descriptive alt text for every published photo; caption optional. Preserve the existing category mapping: City/Street → City & street; Nature/Travel → Further afield; Food → Everyday details. If album curation is extended, maintain existing category/album routes and metadata compatibility.
- Present a review queue with thumbnail, processed size, title, alt text, caption, category/album, order, progress and errors. Allow applying a category to several items, but do not substitute generic or invented alt text for individual review.
- Support keyboard and touch reordering without requiring drag gestures. Provide up/down controls and clear ordering announcements.
- Make draft upload and publication separate, understandable actions. Saving a hosted draft crosses the local-to-cloud boundary even though it is not public. Explicitly confirm that transfer. Publication requires a separate review of the exact public derivatives and metadata.
- Preserve the first published item's role as collection lead; respect the owner's chosen ordering. Maintain existing edit, replacement, unpublish and deletion functionality and accessible gallery viewer.

### Data and security contract

| Component | Requirement |
|---|---|
| Owner route | `/app/archive/gallery` with existing server-checked authorization and same-origin write protection |
| Private archive | Existing `/app/archive` selection; source original remains unchanged |
| Hosted data | Existing `PhotoLibrary` Durable Object; processed derivative, thumbnail, permitted public metadata, publication state and catalogue revision |
| Public collection | Me-Myself reads public catalogue without credentials; only published items and images available |
| Consent | Upload and publication separate; publication/deletion retain recent verification |
| Concurrency | Preserve catalogue revisions and stale-edit rejection; do not introduce last-write-wins publishing |
| Limits | Existing 100-photo cap including drafts; validate per-item sizes and total remaining capacity on client and server |
| Costs | Existing service, quota-dependent; no new storage service or paid upgrade by default |

### Failure handling

- A failed file must not discard the rest of the local queue. Allow cancel and individual retry.
- Upload interruption: distinguish not attempted, pending, confirmed, failed and outcome unknown. Reconcile with authoritative catalogue before retrying; avoid duplicate records using stable operation identifiers or equivalent idempotency.
- Publication failure: do not claim all photos are published if some requests failed. Prefer an atomic batch where supported; otherwise report precise per-item status, re-read catalogue and allow explicit recovery. Do not broaden consent on retry.
- Stale revision: block update, show current state, permit review and retry; never silently overwrite a newer catalogue.
- Capacity exceeded: show remaining slots; allow selection changes without deleting old images.
- Session expiry/recent verification: preserve local review where safe; require existing reauthentication and re-confirm affected operations as necessary.
- Unpublish/delete: block subsequent public image and thumbnail reads as existing contract requires. Explain that visitor downloads, caches outside control and copies cannot be recalled. Test caching and invalidation explicitly.
- Replacement: preserve existing URL-change behaviour; verify stale URL access semantics, cleanup and catalogue consistency.
- Public feed outage: keep accessible retry and honest empty/error states. Do not leak draft metadata in fallback content.

### Hosted gallery recovery plan

Design a separate authenticated export/recovery workflow for processed hosted copies and metadata. Do not merge it into local IndexedDB backup or imply that original files are recoverable from derivatives.

Proposed export: explicit owner action, clearly scoped to selected/all hosted drafts and published copies, versioned manifest with identifiers, order, metadata, checksums and publication states. Any private drafts remain sensitive; choose a protected export format, preferably encrypted where feasible, and warn before plaintext export. Inspect capacity and browser memory; bounded streaming/chunking or another tested approach may be required. Never make export available through public feed endpoints. Never upload an export to another service without approval.

Proposed recovery: validate format, checksums, capacity, permissions and conflicts in a disposable environment; preview additions/replacements; preserve stable IDs/URLs where technically possible. Recovered items should be private drafts by default unless an explicit publication confirmation authorizes the restored public state. Avoid deleting the active gallery to restore a partial export. Confirm actual provider support and quota implications before implementation. Do not run a recovery rehearsal on the real owner's gallery without approval.

### Acceptance criteria

- [ ] Multiple valid images can be processed within the selected batch size; per-file memory and size limits hold on mobile.
- [ ] Invalid format, oversized dimensions/files and decoder failure are individually rejected without breaking valid items.
- [ ] Required metadata enforced; captions and titles escaped; accessible alt text presented by viewer.
- [ ] Cancelled local review uploads nothing; cancelled publication publishes nothing. Hosted drafts are accurately identified as hosted but private.
- [ ] Interrupted/retried requests never create unexplained duplicate items or false success states.
- [ ] Stale edits rejected; capacity enforced server-side; unauthorized and cross-origin writes blocked.
- [ ] Public catalogue and image endpoints do not reveal drafts; unpublish blocks subsequent public reads under documented cache behaviour.
- [ ] Ordering, replacement, image URLs, thumbnails, albums, filters, keyboard/swipe/pan/zoom and retry continue working in Me-Myself.
- [ ] Gallery export/recovery design documents coverage, exclusions, migration, quota, consent and rollback; synthetic rehearsal precedes any real restore.
- [ ] No original photo, private tag, filename, unrelated record or EXIF is transmitted through the publishing path.

---

## 7. Codex Command Center — reliability, not unrestricted access

### Preserve the four distinct AI experiences

| Experience | Role | Boundary |
|---|---|---|
| Byte | Public portfolio guide with bounded local responses | No private workspace data |
| Companion | Permission-scoped local navigation, commands and summaries | No general access to coding records |
| AI Studio | Local/simulated text workflows, prompt templates and optional compatible browser model | Simulated provider costs are not real billing; no paid API by default |
| Codex Command Center | Approved turns through installed Windows companion and eligible ChatGPT-authenticated Codex runtime | Selected text only, per-turn consent, no unattended execution |

Current recorded evidence: two approved real turns on disposable synthetic projects through an earlier runner; simulated integrated page testing. Real signed-in end-to-end behaviour, follow-up and interruption are still unverified according to the dated brief. Do not treat prior approvals as permission for a new real turn.

### Current limits to retain

- Owner signed in to WILL OS; configured Windows PC and local companion; browser local-network permission may be needed.
- Manual project profiles/tasks, release evidence, blockers, selected progress imports and local audit events work independently of a model. Repository labels or links grant no repository access.
- Selected prompt, project and branch labels, up to four UTF-8 source files with combined source limit of 24 KB. Verify actual byte-limit implementation (not JS character count); don't silently expand it.
- Owner edits copies and reviews outgoing text before approving each turn. Earlier turns can provide context; disclose that clearly before sending.
- Scoped Worker grants; no remotely hosted shell. No original file edits, unrestricted shell, automatic commits, unattended tasks or deployments through this integration.
- Streamed results, follow-up, stop, change previews, copy, manual plaintext transcript export. Hosted live transcripts are not automatically saved; official desktop history is separate.
- A phone cannot operate another PC's installed companion under the current design. Do not advertise remote execution.
- Keep no-paid-API-fallback rule and existing subscription eligibility checks. No API keys or credentials in local prompt records.

### Proposed diagnostics and interface

Within existing `/app/lab/codex`, add a connection panel that can show:

1. WILL OS session state (authenticated, expired, reauthentication required).
2. Windows companion detection, running state, protocol compatibility and safe restart/setup guidance.
3. Browser local-network permission or connection failure; avoid confusing permission denial with provider failure.
4. Actual provider account/authentication/eligibility state, if available through supported mechanisms; otherwise display unknown and official sign-in/check guidance.
5. Usage allowance state only if exposed by a supported provider interface; otherwise link to official usage settings. Never invent remaining quota or retry time.
6. Execution permission: review and approval required for each turn.

Show project cards, project/branch context, selected files and total source bytes, request preview, approval step, output state, diff review, retry/follow-up, stop and export controls. Make errors actionable and readable on mobile without implying that mobile remote execution works. Use existing design tokens and bounded monospace panels; no secrets in diagnostics or logs.

### Request lifecycle

Suggested state model (adapt to existing protocol): disconnected → ready → draft → review → approval pending → approved → streaming → completed / interrupted / failed / stopped. Approval grants must be scoped to the intended request and validated by both sides according to existing security model. Editing content or context after approval invalidates that approval. Expired/replayed grants fail safely. Do not automatically resend a failed or interrupted request; a subsequent provider turn requires a fresh review and approval.

Display exactly selected text, destination, project/branch labels and relevant prior-context behaviour. Provide locally computed byte count and prevent out-of-bounds selection. Redact or warn about likely credentials and sensitive content, but never represent heuristic scanning as complete secret detection. Keep private records out of Codex context unless a separately permitted, explicitly selected workflow allows them; unrelated records and employer data must remain excluded by default.

Provide checkpoint templates using selected `AGENTS.md`, `PROGRESS.md`, `CHANGELOG.md` and relevant plan files. Selecting documentation is not automatic file access. Maintain the current source limits; split or summarize locally only with transparent review, not silent upload. Improve response recovery and manual diff preview. An interrupted stream must be marked incomplete, not successfully completed. Make plaintext transcript export consequences explicit and retain existing manual handling.

### Provider and subscription requirements

The previous product review identified supported OpenAI Codex app-server/SDK paths and potential authorized ChatGPT plan usage for eligible integrations. This is not blanket permission or assurance of eligibility. Account plans, preview programmes, authentication, usage and pricing can change. Re-check current official documentation at implementation time; do not use undocumented scraping, credentials relay, session-cookie reuse or usage-limit circumvention. Preserve existing compliant authentication integration if verified.

Official verification starting points:

- https://developers.openai.com/codex/
- https://help.openai.com/
- https://platform.openai.com/docs/

If plan-backed requests hit a usage limit, stop initiating further requests, explain the actual provider response and provide the official usage/settings path. Do not silently fall back to paid APIs, automatically switch accounts, or promise that a reset or subscription grants unlimited access. If an integration is ineligible, retain useful manual project-management functions and document the blocker. API billing, new authorizations and real model calls require explicit owner approval.

### Acceptance and validation matrix

- [ ] Manual project management and prompt templates work without a connected model.
- [ ] Diagnostics distinguish expired app session, missing companion, browser permission denial, version mismatch, provider auth error, usage limit and unknown state.
- [ ] UTF-8 byte limits and file count enforced; no directory-wide selection or unrelated automatic context collection.
- [ ] Request preview matches transmitted approved content; modification invalidates pending approval; replay/expiry/invalid scope rejected.
- [ ] Mocked streaming, follow-up, stop, interruption, reconnection and provider failures tested; no duplicate turns from retry.
- [ ] Output is safely rendered; code and model text are not executed automatically; diff preview is manual and reviewable.
- [ ] Plaintext transcript export is clearly labeled and requires user action; no automatic hosted transcript storage.
- [ ] Logs omit secrets, source content and private records; coding data remains outside search/Companion access.
- [ ] Provider usage-limit errors do not trigger paid fallback or unattended retries.
- [ ] Versioned website/companion compatibility and rollback tested using synthetic environments.
- [ ] Full real signed-in end-to-end turn, follow-up and stop/interrupt acceptance remains gated on separate owner authorization. Record live acceptance independently of simulated tests.

---

## 8. Privacy and security architecture

### Layered protection

1. Owner identity: password, MFA proposal, secure recovery, session revocation.
2. Application isolation: protected assets and routes, origin boundaries, script policy, least privilege.
3. Local data protection: device protection today, carefully evaluated application-level encryption and locking in future.
4. Recovery: encrypted backups, verification, selective merge, schema migration and rollback.
5. External permissions: intentional publication, scoped provider authorization and per-turn context review.

### Authentication — preserve convenience already delivered

The V2 brief documents the following; verify against implementation before changes:

| Setting | Existing / V3 direction |
|---|---|
| Single-owner activation/password | Preserve existing owner identity and one-time activation protections |
| Default absolute session | 24 hours; retain |
| Remember trusted device | Maximum 30 days; retain as opt-in |
| Inactivity | Two hours; retain |
| Session rotation and expiry warnings | Preserve and regression-test |
| Device management and revocation | Preserve and regression-test |
| Logout and cross-tab locking | Preserve; verify actual invalidation and cached/private UI behaviour |
| Cookies | Secure, HttpOnly, strict same-site, server checked; audit exact scope and attributes |
| MFA | Not currently available; evaluate WebAuthn/passkeys or TOTP after threat-model review |
| Self-service recovery | Not currently available; design a safe owner-recovery path before stronger lockout mechanisms |

Do not reintroduce the earlier fixed 30-minute login policy. Maintain recent verification for sensitive operations. A session expiry or masking feature does not encrypt local data. Never bypass authorization to implement offline access.

V3.0 should immediately audit access protections and correct confirmed regressions using synthetic tests: direct private route and asset access, API authorization, session expiry/revocation/rotation, activation replay, brute-force protections, input validation, XSS, CSRF/origin checks, protected caching, logging and cross-tab locking. Do not defer a discovered exploitable defect simply because MFA/encryption are later-phase work.

MFA/account recovery V3.1 design requirements: evaluate device/browser support and owner lockout scenarios; require authenticated recent verification to enroll or change factors; use established WebAuthn/TOTP implementations; protect recovery material; rate-limit recovery attempts; revoke compromised sessions; do not weaken recovery into an authentication bypass. Keep a tested fallback/owner-preserving migration and factor-loss recovery process. Owner must approve mechanism and enrollment before use on real account.

### Public/private origin isolation

Current public WILL OS and private Sanctuary share an origin; public pages are script-free. Browser storage is origin-scoped, not path-scoped. Public code running on that origin could potentially read private browser-local data. Keep public JavaScript disabled, and preserve existing static rendering and protected bundle separation. Verify response policies and asset boundaries; don't casually add service workers, analytics, public interactive scripts or a shared third-party script.

Future design option: separate public launcher origin and private Sanctuary origin, sharing only branding and allowlisted theme names. Me-Myself already has a distinct origin. Do not share login tokens, private storage, or session state across public sites. Cross-origin themes should remain non-sensitive and strictly allowlisted.

Origin migration dependencies (research before any production change):

- Inventory current IndexedDB, local/session preferences, drafts, cookies, OAuth callbacks if any, service workers/caches, direct links and hosted data endpoints.
- Implement a verified owner-controlled encrypted export/import or carefully authorized migration bridge; origin changes do not move IndexedDB automatically.
- Preserve OwnerAccount and PhotoLibrary; review route/authentication, cookie scope, CORS/origin checks, gallery reads and local companion grants/allowed origins.
- Update app switcher and existing URLs without leaking query-string secrets. Provide a compatible old-route transition with clear recovery instructions.
- Test old-to-new migration, rollback, duplicate/replayed migration, missing backup, denied companion permission and authentication loss using synthetic records.
- Do not destroy the old local store, redirect the real owner, modify production DNS or enable a new deployment until migration and recovery are accepted and authorized.

### Device-local encryption research (V3.1)

Local IndexedDB records remain unencrypted after logout in the V2 brief. Assess the owner's threat model, supported devices and sensitivity categories before selecting whole-workspace or selective encryption. Start with documented architecture and a disposable prototype, not an in-place rewrite of real data.

- Use established cryptographic APIs (e.g., Web Crypto) and reviewed authenticated encryption/key derivation; no home-grown cryptography. Document algorithm versions, key lifecycle, nonces, salts, associated metadata, key rotation and recovery.
- Do not store persistent usable decryption keys alongside encrypted records in a way that nullifies protection. Keep unlock secrets out of logs, URLs, analytics, browser storage and backups unless specifically protected by the key design.
- Define auto-lock, explicit lock, logout, memory lifetime, cross-tab behaviour, error recovery and fresh-device unlock. Avoid claiming memory wiping is guaranteed in JavaScript.
- Evaluate encrypted indexes/search, analytics and record relationships. Minimize plaintext metadata and side-channel leakage; document unavoidable exposure and performance tradeoffs.
- Test wrong key, lost recovery key, tamper, upgrade, interrupted re-encryption, rollback and lock/unlock. Require verified backup before any migration and a reversible staged strategy with clear completion state.
- Encryption helps protect data at rest under its threat model; it cannot protect already decrypted data from malicious code running in an unlocked workspace. Do not claim absolute protection against compromised devices.
- Lost encryption keys can make data permanently unrecoverable. Design recovery first; explain risks and obtain owner decision.

### Boundary matrix

| Data | Default location / policy | Explicit crossing allowed |
|---|---|---|
| Finance and sensitive personal records | Local, no public exposure | Verified encrypted transfer; future separately authorized encrypted sync |
| Work journals / employer information | Local; only process when employer policy permits | Owner-approved appropriate export, never automatic AI or public publishing |
| Spreadsheet source rows | Session-only browser processing | Explicit local export; never persistent backup/sync or automatic provider upload |
| Private archive photos and documents | Local unless explicitly choosing hosted photo derivative | Selected derivatives/approved metadata only; never originals by default |
| Hosted gallery drafts | Private hosted PhotoLibrary | Explicitly confirmed publication of selected copies |
| Codex source and planning records | Coding-specific boundaries | Selected approved per-turn provider request; separately controlled manual export |
| Preferences/themes | Local; allowlisted theme passed between public sites | Non-sensitive theme only, no shared authentication |
| Auth credentials/session grants | Existing protected account/runtime mechanisms | Never workspace export, logs, public pages or prompts |

Maintain separate privacy and permission checks at actual data boundaries, not just UI hiding. Use synthetic fixtures in tests; never request real confidential data. Do not add telemetry on sensitive pages or send private inputs to third parties for error monitoring.

---

## 9. Cross-device continuity and selective synchronization

### Options and recommended sequence

| Approach | Convenience | Privacy considerations | Complexity | Release |
|---|---|---|---|---|
| Manual encrypted export | Low | Good if backup/key handled securely | Low | Improve in V3.0 |
| Guided device transfer | Medium | Good if owner controls encrypted file | Medium | V3.1 |
| Selective encrypted cloud backup | Medium | Depends on key design, metadata and access | High | Investigate later |
| Automatic end-to-end encrypted sync | Very high | Depends on reviewed implementation and recovery | Very high | V3.2+ |
| Store everything directly in cloud | High | Weaker local-first guarantees | Medium | Avoid |

Login is not synchronization. Preserve manual transfer as a safe fallback. Build selective sync only after recovery, identity hardening and encryption prerequisites are validated. An authorized login on another device must not silently upload or restore local records.

### Proposed category settings

The review showed a selectable-category interface. The owner toggled all eligible options on in that concept, with spreadsheet data disabled. This is a UI exploration, not consent to any actual transfer. Actual implementation must start opt-in, disclose destination and consequences per category, and default sensitive categories to off. Do not infer permission for employer records from the prototype.

| Category | Sensitivity | Initial concept recommendation |
|---|---|---|
| Appearance and preferences | Low | Offer opt-in first |
| Tasks and personal calendar | Personal | Offer opt-in first |
| Personal knowledge notes | Potentially sensitive | Off until approved |
| Fitness records | Personal | Off until approved |
| Financial records | Sensitive | Off until approved; encryption review |
| Work journals | Potentially confidential | Off; require employer-policy and separate authorization where applicable |
| Private photographs | Sensitive, large | Off; separate storage/size review; not equivalent to hosted public gallery |
| Coding records | Separate permission boundary | Off; scope to approved planning data; exclude secrets and live transcripts by default |
| Spreadsheet source data | Session-only | Disabled / never sync |

### Design requirements before implementation

- Specify authorized device enrollment, device identity, revocation and new-device recovery. Owner account authentication alone must not grant access to decryption keys.
- Client-side encryption before transmission; server should not receive plaintext record contents or usable decryption keys if claiming end-to-end encryption. Document unavoidable metadata, traffic and record-size leakage.
- Stable IDs, versions, conflict detection, deterministic resolution rules, deletion tombstones, idempotency and transaction guarantees. Prefer explicit review for conflicting meaningful edits; don't use a simple timestamp overwrite as universal conflict resolution.
- Preserve module separation, reference integrity and local-only categories. Define cross-category dependencies, e.g., an inventory receipt linked to a local archive image.
- First-sync preview: report what will be uploaded/downloaded/merged and where. Never treat enabling a category as consent to publish it publicly or send to AI.
- Disable-sync flow: distinguish stop future syncing, remove remote copies, and delete local copies. No destructive default. Document retention, revocation and limits of remote deletion.
- Handle network loss, queued changes, duplicate retries, clock skew, device loss, revoked device, storage limits, partial updates, migrations and key rotation. No silent loss or fake successful status.
- Provide accessible sync state, last confirmed sync, pending changes, failures, quota and conflict review. No guarantee of background activity when browser is closed.
- Estimate actual storage, request and operational costs; compare existing provider allowance and alternatives. Any new service, cloud upload, billing, remote storage, account authorization or real sensitive-data sync requires approval.
- Use synthetic records for prototype and security tests. Retain local-first operation when sync is disabled/unavailable.

### Future acceptance gates

- [ ] New browser/device receives only explicitly approved categories after authentication and key recovery; other local records never leave device.
- [ ] Tampered ciphertext and invalid revisions fail safely; server never receives plaintext under the selected design.
- [ ] Concurrent changes and deletions resolve without data loss or resurrection; repeated retries idempotent.
- [ ] Revoked device cannot obtain new authorized data; explain previously downloaded local copies cannot be remotely recalled reliably.
- [ ] Offline/reconnect, failed upload, quota, lost device, lost key, rollback and migration scenarios tested.
- [ ] Sync disabled by default and category consent/audit distinguish backup, sync, gallery publishing and provider requests.
- [ ] Cost and security review accepted before real-world rollout.

## 10. Other improvements and future releases

### Mobile, accessibility and ecosystem navigation (V3.0)

These are cross-cutting improvements, not additional apps. Inspect actual user flows on both sites and avoid a wholesale design rewrite.

- Keep public routes and all working Me-Myself chapters, game experiences, project dialogs, photography controls, Byte and contact links. Prefer direct, accurately labeled app-switcher destinations when an intermediate page adds no useful content. Preserve valuable editorial landing pages and direct-link compatibility. Avoid misleading labels that imply the illustrated WILL OS gallery is the live photo collection.
- Preserve script-free WILL OS public pages, shared appearance design and allowlisted theme transfer. No cross-origin private storage or authentication sharing.
- Improve narrow-screen layouts, navigation menus, safe areas, readable form text, touch targets, scrollable tables, dialogs, inline errors and empty/loading states. Make primary actions reachable without mouse hover or drag-only interaction.
- Target accessible contrast, visible focus, logical heading order and focus order, labelled inputs/icons, keyboard navigation, dialog focus trap/return and Escape, screen reader status announcements, reduced motion and non-colour-only states. Use WCAG 2.2 AA as a target where applicable; do not claim conformance without a proper assessment.
- Test desktop, tablet and mobile viewport widths (including 390, 820 and 1,440 px used previously), wide-short desktops, zoom/scaling and physical devices where available. Include Chromium and non-Chromium browsers; document unavailable physical devices/screen readers instead of claiming tests passed.
- Maintain the existing recorded 13 homepage viewport checks and all four themes, cross-site navigation, viewer gestures and retry behaviours. Add targeted regression tests for changed routes.
- Measure before and after where useful: number of navigation steps, interaction completion, responsiveness and page load; do not fabricate performance improvements.

### Future additions

| Feature | Value | Suggested phase | Dependencies / permission |
|---|---|---|---|
| Personal Wrapped | Improve existing annual summaries across recorded life data | V3.1 | Shared summary calculations; privacy scopes; incomplete data labels |
| Weekly Review | Selected tasks, learning, work journal | V3.1 | Daily workspace flow; existing reports; no new module |
| Smart Reminders | Improve task, renewal, warranty and backup alerts | V3.1 | Existing in-app reminders; clear limits when app closed |
| Real Google Calendar | Read approved events in Overview | V3.1 | Owner OAuth approval, provider configuration, security and revocation |
| Native desktop launcher | Enhance existing Windows companion experience | V3.2 | Versioned protocol, installation and device compatibility |
| Personal publishing studio | Optional reviewed publication of selected books, games, project updates | V3.2 | Gallery trust model, explicit consent and public schema design |
| Encrypted selective sync | Cross-device access to approved categories | V3.2+ | Recovery, encryption, identity and conflict handling |
| PWA | Installation convenience and carefully scoped offline behaviour | V3.2+ | Private auth/cache review, origin isolation decision, storage tests |
| Autonomous agents / live market feeds | Possible later value | Defer | Separate threat model, provider permissions, billing and owner approval |

### Real Google Calendar integration

The current Calendar consent/event integration is simulated. Do not mislabel it as connected. Begin with a read-only design and the narrowest appropriate supported OAuth scopes (e.g., event read-only if sufficient; verify current Google requirements). The initial implementation should read explicitly approved calendars/events for Overview, not write to calendars or access mail, contacts or unrelated Google services.

- Register authorized redirect URLs, implement appropriate OAuth state/PKCE and token handling per provider requirements. Assess where tokens are stored, revocation, scope consent, expiry/refresh, error handling and account switching. Do not embed credentials in front-end code.
- Confirm calendar choice, event fields, cached data retention and whether event details are sensitive; avoid automatic work-report or Codex inclusion. Respect timezone and recurring/all-day events.
- Read-only external events should be distinguishable from local tasks. Do not duplicate events or invent calendar entries; provide unavailable/disconnected states and last verified refresh.
- Validate with fixtures and mocked responses first, then separately authorized real owner acceptance. No actual account connection or token requests during planning.
- Official documentation: https://developers.google.com/workspace/calendar/api/auth and https://developers.google.com/identity/protocols/oauth2. Re-check scopes, consent requirements, quotas, verification and cost before implementation.

PWA/offline note: the existing signed-in hosted app requires a network connection; demo offline caching is separate. Do not advertise authenticated offline access until a threat model and tested unlock/cache boundary support it. Do not cache private HTML, API responses or assets in ways that bypass authentication or expose data to public-origin scripts.

---

## 11. Phased engineering roadmap and dependencies

Use a separate V3 tracker. Previous 33 of 39 locally verified checklist items predate later additions and do not represent V2 or V3 completion. Reconcile current release records rather than incrementing an outdated count.

### V3.0-A — Recovery Foundation (start here)

Dependencies: current source audit, test fixtures, storage inventory and existing backup-format understanding.

- [ ] Reconcile existing `PROGRESS.md`, release evidence, documentation and actual implementation. Record a new V3 baseline and unknowns.
- [ ] Inventory every record type, storage location, schema/version, coverage/exclusion and reference. Reproduce partial-restore risk using disposable synthetic records.
- [ ] Audit authentication, public/private asset boundary and backup security; fix confirmed issues before dependent work.
- [ ] Implement backup inspection, verification, clear coverage and restore preview.
- [ ] Make selective merge the non-destructive default; explicitly separate destructive full replacement and pre-change recovery checkpoint.
- [ ] Test legacy v1, malformed/tampered imports, quota and interrupted migrations, conflict resolution and repeat import.
- [ ] Complete synthetic full recovery on fresh profile; document separate gallery coverage and recovery plan.
- [ ] Document migration and rollback, run release gates, record stable checkpoint and exact next task.

Gate: demonstrated safe import/restore and verified synthetic recovery; no destructive owner operation or production deployment without approval.

### V3.0-B — Daily Workspace

Dependencies: validated recovery, stable record IDs, actual task/journal schemas and regression fixtures.

- [ ] Audit Overview, quick capture, task creation/completion and journal/report steps; measure baseline where possible.
- [ ] Connect optional task/learning journal references without modifying old report text.
- [ ] Improve daily, weekly and monthly report previews and inclusion controls.
- [ ] Unify summary calculations for authorized Overview, Analytics and Companion views.
- [ ] Improve mobile/touch/keyboard interactions; preserve English and Chinese headings, timezone and privacy exclusions.
- [ ] Validate idempotency, recurrence, date boundaries, deleted sources, manual edits, cancel and undo.
- [ ] Simplify redundant navigation and forms after verifying actual behaviour; retain existing routes and themes.
- [ ] Run regression and accessibility checks; checkpoint and document.

Gate: measurable fewer-step capture; no duplicate records; deterministic report results; no unintended private data inclusion.

### V3.0-C — Publishing & Codex

Dependencies: recovery plan, gallery schema and limits, existing companion protocol/authorization and synthetic test harness.

- [ ] Implement controlled multi-photo intake and bounded processing.
- [ ] Add bulk metadata review, accessible ordering, separate draft upload/publication consent, retries and stale revision handling.
- [ ] Design and, where feasible within approved scope, implement separate hosted gallery export/recovery using synthetic data; preserve original-file exclusions.
- [ ] Verify public photography feed and linked routes in both repositories; run shared-theme and viewport regression checks.
- [ ] Add Codex connection diagnostics, context byte indicator, request review, checkpoint prompts, output states and plaintext export warning.
- [ ] Validate simulated provider follow-up, interruption, stop, usage limit, denied permission and version mismatch.
- [ ] Prepare separately authorized real owner acceptance procedures; do not perform actual uploads, signed-in live publishing or live Codex turns without approval.
- [ ] Run complete V3.0 release gates; record unresolved owner acceptance and provider/budget blockers independently.

Gate: consent-preserving publishing, recoverable failure states, no permission expansion, accurate distinction between simulated and live evidence.

### V3.1 — Trust & Integration (conditional)

Dependencies: V3.0 stable; owner decisions on devices, encryption, MFA and budget; approved architecture and verified recovery.

- [ ] Design stronger identity protection and safe account recovery; prototype/test using synthetic owner records.
- [ ] Evaluate selective or full device-local encryption and key recovery; test migration/rollback before any real changes.
- [ ] Assess separate private origin; decide whether migration is warranted, with cost and data migration plan.
- [ ] Improve Weekly Review, Personal Wrapped and reminders by reusing validated summary/alert infrastructure.
- [ ] Prepare read-only Google Calendar OAuth integration with least privilege; gate real account authorization and deployment.
- [ ] Complete physical-phone, non-Chromium and screen reader checks where available; mark unavailable tests explicitly.
- [ ] Obtain explicit decisions/approval before activation of any new security, provider or account configuration.

### V3.2+ — Continuity Across Devices (conditional)

Dependencies: encryption/key recovery, identity security, backup restore, stable records and conflict handling, approved storage and operating cost.

- [ ] Design selective encrypted synchronization and device enrollment/revocation.
- [ ] Prototype conflict, deletion, retry, offline/reconnect, recovery and migration logic with synthetic records.
- [ ] Evaluate storage, request quotas, metadata leakage and total recurring cost.
- [ ] Validate owner-controlled category opt-in, non-destructive disable and revocation behaviour.
- [ ] Consider safe PWA installation/offline support and desktop launcher integration.
- [ ] Consider explicitly reviewed publishing extensions for books/games/projects; never expose private records automatically.
- [ ] Add further integrations only if owner authorizes them; keep autonomous coding and live market feeds deferred by default.

Do not advance a gated phase merely because Codex has capacity. Continue safe independent documentation/tests while waiting for a required decision. Timeline is dependency-driven, not a promise of completion in a fixed number of days.

## 12. Migration, rollback and release evidence

| Area | Migration strategy | Rollback strategy / condition |
|---|---|---|
| IndexedDB schema | Additive versioned schema; verify backup and relationship integrity; fixture test upgrade from supported versions | Restore verified pre-change snapshot if old schema cannot read new data; never assume Git revert undoes database changes |
| Journal references | Optional links and approved snapshot text; preserve historical entries | Disable new linking UI while preserving stored entries and old readers |
| Backup format | Keep legacy reader, validate authenticated manifest, document compatibility and limits | Retain compatible export path or verified conversion; never delete the only recovery image |
| Gallery | Preserve photo IDs, order, publication state and URL contract; revisions and bounded changes | Compatible reader and separately tested catalogue/derivative recovery; no automatic republishing or deleting real items |
| Authentication | Preserve existing OwnerAccount and safe sessions; explicitly version/enroll factors | Secure recovery/compatibility path; never downgrade into bypass or expose activation secrets |
| Origin/encryption | Synthetic migration, verified export/import, key recovery and compatibility | Preserve source store until accepted; no silent redirect, key discard or destructive rollback |
| Shared design files | Version mirrored CSS/design assets together and test both sites | Restore prior compatible design version without content removal |
| Codex companion | Version website-to-companion protocol; detect compatibility | Retain supported previous version or show explicit upgrade requirement; no insecure fallback |
| External integrations | Explicit OAuth consent, narrow scopes and reversible connection | Revoke authorization, stop data flow, handle cached data according to disclosed policy |

Use feature branches and disposable preview/local environments. Do not run a preview with production data bindings unless explicitly authorized and safely isolated. Inspect existing Cloudflare configuration and environment bindings. Keep secrets out of source control and logs. Any production merge/deploy, DNS change, owner-account modification, real data migration or destructive recovery requires approval. Code rollback is not data rollback.

### Definition of done — each feature

- [ ] Requirements and acceptance criteria implemented; no permanent fake provider success or unlabelled placeholders.
- [ ] Existing working routes, features, records, visual identity, theme transfer and security boundaries preserved.
- [ ] Repository-native lint, type check, syntax checks, unit/integration tests and production build pass; record actual commands and outputs.
- [ ] Relevant browser, Worker packaging and protocol tests pass; security and dependency findings reviewed, not suppressed.
- [ ] Mobile, keyboard, screen reader, contrast and reduced-motion behaviour verified where environment permits; remaining checks recorded.
- [ ] Authorization, access boundaries, untrusted input, privacy exclusions and cancellation/failure behaviour tested.
- [ ] Schema/data migration and rollback rehearsed with synthetic fixtures; backup coverage and exclusions documented.
- [ ] Limits, quota and external provider failures handled honestly; additional recurring costs disclosed and approved if necessary.
- [ ] Documentation, change log, roadmap, progress and stable checkpoint updated.
- [ ] Deployment and owner acceptance recorded separately; explicit permission obtained where required.

### Existing validation to preserve (reported V2 release evidence, not rerun here)

WILL OS recorded passing lint, type checks, security scans, builds, 30 unit tests, 37 browser tests, two Worker packaging dry runs and zero reported vulnerabilities at that checkpoint. Disposable Worker tests covered auth, draft/private access, invalid images, cancelled publication, metadata, archive selection, replacement, stale edits, ordering, unpublish and deletion. Me-Myself recorded 13 homepage viewport checks, all four themes, navigation, gestures, albums, escaping, viewer keyboard/retry/removal and live public feed/theme navigation checks at specified viewport sizes. Keep these as regression baselines; counts may change as tests are added. A previous audit does not guarantee current absence of vulnerabilities.

Still open from the snapshot: physical phones, screen readers, non-Chromium browsers, production load and quota behaviour, real owner-device restore rehearsal, real signed-in publishing, full Windows companion acceptance. Do not fabricate completed tests; report blocked/manual gates and how to verify them safely. No previous real-turn or upload approval carries over to another live operation.

### Suggested tracking format

In `PROGRESS.md`, maintain per-task records with: task ID, phase, status (planned / in progress / implemented / locally tested / deployed / owner accepted / blocked), current branch and checkpoint commit, affected files, data/schema impacts, command/test evidence, limitations, pending approvals, rollback procedure, exact next action. Record actual measurements rather than arbitrary percentages. Maintain `CHANGELOG.md` with user-visible changes and migrations, `AGENTS.md` with stable coding rules, `docs/ROADMAP_V3.md` with dependencies and gates, and update current architecture/design/security/gallery/Codex docs as applicable. Keep the original plans as historical context or link to superseding decisions rather than silently deleting requirements.

At session interruption, record the last successful operation, current working-tree state, unfinished files, tests not yet run and immediate continuation task. Save accessible branch/commits according to the repository workflow; separate cloud sessions may not retain unsaved working-tree changes. Do not commit credentials, private records or real owner backups.

---

## 13. Infrastructure, cost and provider verification

Retain existing React, strict TypeScript, Vite, React Router, Dexie/IndexedDB, Zod, Cloudflare Workers and lazy module registry. Retain Me-Myself vanilla HTML/CSS/JS and its Node project-page build. Preserve OwnerAccount and PhotoLibrary SQLite-backed Durable Objects, mirrored shared design files, Windows Codex companion and existing deployment configuration. A new framework, cloud database, paid AI API or generic CMS is not required for V3.0.

The previous review noted that SQLite-backed Durable Objects are supported on Workers Free and cited a 1 GB per-object limit. This is a provider capability to re-check at implementation time, not a measurement of this account or guarantee of free operation. Verify current limits, included requests, CPU/storage/database operations, object size, quota behaviour and pricing against official documentation:

- https://developers.cloudflare.com/durable-objects/platform/limits/
- https://developers.cloudflare.com/durable-objects/platform/pricing/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/platform/pricing/

Gallery theoretical maximum under current app caps (decimal units): 100 × 1.5 MB derivatives = 150 MB; 100 × 90 KB thumbnails = 9 MB; total = 159 MB, or about 15.9% of a nominal decimal 1 GB. This excludes database/metadata/index overhead, temporary replacement copies, request and processing costs. It is not observed usage and is not justification to raise the catalogue cap. Inspect actual cleanup and replacement behaviour and provider quotas with authorized/synthetic methods before changing limits. Never claim exact remaining storage or pricing without verified evidence.

| Feature | Existing stack sufficient? | New cost / authorization considerations |
|---|---|---|
| Safe backup/merge, daily workflows, navigation, accessibility | Yes | No extra recurring service expected |
| Gallery batch and recovery | Existing storage likely sufficient at current cap, subject to testing | Hosted operation quotas; no new service by default |
| Codex diagnostics | Yes, existing companion plus mocked testing | Eligible existing plan limits; real requests require approval; no paid fallback |
| MFA, encryption and origin review | Prototype on existing stack | Owner enrollment/recovery decision; potential new origin/DNS only if approved |
| Google Calendar | Requires real provider configuration | OAuth authorization, quota/verification review; not current simulation |
| Selective encrypted sync | Requires additional storage/protocol design | Potential storage/request cost; security and owner upload authorization |
| Background notifications, live feeds, autonomous agents | Not required | May need new services/permissions/billing; defer |

Target: **RM 0 additional recurring cost for V3.0**, conditional on existing included allowances. No exact cost estimate without account-specific usage and current provider documentation. Do not create paid resources, upgrade plans or add billing details. Prefer existing subscriptions only when supported and eligible, without bypassing limits. If cost or eligibility is uncertain, document it and provide a local/manual alternative.

## 14. What to leave alone

- WILL. branding, My World. Redefined. tagline, editorial type and four themes.
- Me-Myself cinematic portfolio, photography interaction, Byte, existing games, rooms, routes, case studies and collections.
- Independent repositories/deployments and versioned shared design files; do not merge codebases simply for consistency.
- Public WILL OS script-free boundary and separate protected bundles; no public access to private workspace.
- Current 24-hour / 30-day trusted-device / two-hour inactivity policy unless owner explicitly revises it.
- Existing owner account, secure sessions, device controls, publication/recent-verification consent and private draft isolation.
- Local-first spreadsheet processing and session-only source rows; separate private/public collections.
- Approval-based Codex turns, selected context limits, local companion, no paid fallback or unrestricted permissions.
- Existing functional modules, templates, record identities, URLs and accessibility behaviours.

Do not add a third AI assistant, duplicate task/notes app, separate photography website, generic CMS or full dashboard rewrite. V3 should make existing features work better together.

## 15. First task for Codex — copyable kickoff instruction

> Read `WILL_OS_V3_REVIEW_BRIEF.md`, `WILL_OS_V3_CONTINUITY_PLAN.md`, the master plan, V2 enhancement plan, `AGENTS.md`, `PROGRESS.md`, `CHANGELOG.md` and relevant current source/docs. Continue the existing project. V3 is about continuity, reliability, daily usability, privacy and maintainability, not creating more unrelated modules.
>
> Begin with V3.0-A. Audit backup, restore, selective merge, IndexedDB migrations and recovery using synthetic fixtures only. Inventory every persisted record and storage location, verify version 1 format and limits, reproduce partial-restore data loss risk, implement a non-destructive preview/merge workflow, explicitly separate full replacement, and test conflicts, invalid passphrases, tampered backups, unsupported versions, quota, interruption, legacy migration and fresh-profile recovery. Preserve all existing records and compatibility wherever feasible. Design a separate PhotoLibrary recovery plan. Audit auth and public/private boundaries and fix confirmed issues.
>
> Establish the dedicated V3 roadmap, migration/rollback and acceptance tests, then continue feasible V3.0-B and V3.0-C tasks sequentially after their gates pass. Do not stop unnecessarily after the first task, but do not skip dependencies or approval gates. Treat V3.1 and V3.2+ as conditional extensions pending owner decisions and security/cost review.
>
> Maintain the original master plan, `AGENTS.md`, `PROGRESS.md`, `CHANGELOG.md`, V3 roadmap and relevant architecture/security/design docs. Checkpoint work continuously. Preserve current functionality and both deployments. Use repository-native lint, type checks, tests and builds. Never claim simulated, untested or undeployed work is fully accepted.
>
> No paid services, real account connections, real data uploads, destructive operations, live model turns or production deployment without explicit approval. Do not weaken authentication, expose private records or bypass usage limits. If blocked, document exactly why and proceed with independent safe tasks. At every checkpoint report implementation, test evidence, migration/rollback, limitations and exact next action.

### Session recovery prompt

> Resume WILL OS V3 from the existing repository. Read `AGENTS.md`, `PROGRESS.md`, `CHANGELOG.md`, `WILL_OS_V3_CONTINUITY_PLAN.md`, `WILL_OS_V3_REVIEW_BRIEF.md`, the master/V2 plans and relevant roadmap/docs. Check branch, commits, working tree, actual code and test evidence; do not trust an outdated progress count. Identify the next unfinished approved task and continue from that checkpoint without regenerating completed features. Preserve uncommitted unrelated work, safety gates, privacy boundaries and existing deployments. Run relevant verification and update progress continuously. Record blockers and approval requirements; do not bypass them. Continue feasible independent work until V3.0 acceptance gates are met or a genuine blocker prevents further safe work.

## 16. Owner decisions that may change the plan

These questions were proposed in the review and have not been answered. Do not invent preferences or treat recommendations as owner approval. V3.0 local-first safety and usability work can proceed without them; later architecture decisions should wait where the answer materially affects design.

1. **Everyday devices:** Windows laptop only; laptop and phone; or multiple computers/mobile devices?
2. **Sync importance:** Essential; useful but manual backup acceptable; or completely local storage preferred?
3. **Sensitive data protection:** Encrypt selected sensitive modules; encrypt the entire private workspace; or prioritize convenience with device-level protection? Explain tradeoffs rather than implying device-level protection covers every threat.
4. **Development emphasis:** Daily life/work productivity; Codex/developer tools; photography/public identity; or balanced?
5. **Additional monthly infrastructure budget:** RM 0 (existing services only); up to RM 10; up to RM 30; or flexible if useful?

Proposed defaults until clarified: local-first, manual encrypted transfer, balanced V3.0 priorities with recovery first, existing service allowances only, no real integrations or sync enabled without approval. The category-selection concept is not an answer to these five questions.

---

## 17. Review limitations and final success criteria

This plan consolidates the product review grounded in the supplied V3 snapshot, including reported release tests and proposed workflow/interface concepts. It is not a fresh repository audit, live account verification, benchmark, security certification or confirmation of current subscription eligibility. No code, deployments, accounts or live data have been changed. The proposed roadmap, batch size of 10, safety gates, selective-sync defaults and engineering designs are recommendations; validate against current source and owner decisions. Official provider documentation must be rechecked when implementing mutable features, quotas, pricing and authentication. Example dashboard and diagnostic states in the review were illustrative, not live records.

V3 succeeds when the owner can safely recover supported records, use everyday features with fewer repeated actions, publish selected photographs with explicit control, understand Codex connection/approval/limit states, and use the existing ecosystem without sacrificing privacy, reliability, accessibility or budget. Record measurable acceptance and remaining unknowns. Do not measure success by module count.

**V1: Foundation — Build the ecosystem.**
**V2: Expansion — Connect the applications.**
**V3: Continuity — Make everything reliable.**
