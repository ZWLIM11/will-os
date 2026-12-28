# WILL OS releases

## Gallery copies and the iPhone download

- Open the current Archive or Gallery photo directly in Creative Studio, crop or zoom, then save a new private copy. The original keeps its pixels and publication status.
- Return to the saved photo, cancel without writing, or retry an interrupted draft save without reusing the original as the target.
- Added a downloadable, removable iPhone Web Clip on the install page and kept the Safari Home Screen option.

## Save and share on iPhone

Published from GitHub main at bd352dc. Cloudflare and signed-out checks passed.

Creative Studio adds a mobile export preview for saving or sharing an edited copy, with a separate file download.

## Creative Studio on iPhone

Published from GitHub main at cae657b. Cloudflare and live signed-out checks passed.

Creative Studio opens a full-screen editor on phones. Drag and pinch to crop each frame, use sliders for precise adjustments and download a local copy from the toolbar. The preview stays visible as the settings scroll. A vertical swipe over a slider preserves the crop and undo history. The editor reports the number of selected photos and retains the last working image if the next file fails. Download again reuses the prepared image until the next edit.

## Full-screen photo previews

Published from GitHub main at dddc5f9. Cloudflare and live signed-out checks passed.

Added full-screen previews with pinch and double-tap zoom, bounded panning, swipe navigation, keyboard shortcuts and a separate Close button. Archive previews follow the current filters.

## iPhone gallery and file uploads

Published from GitHub main at f0d0463. Cloudflare and live signed-out checks passed.

Made the Gallery upload editor easier to use in landscape. Added a shortcut to photo actions and scrollable confirmations for private saves, publication and discarding edits. At large text sizes, the whole popup scrolls so its message and buttons stay reachable. File pickers keep their native system chooser and batch controls wrap to fit phone screens.

## iPhone date, category and filter pickers

Published from GitHub main at 0a2b07f. Cloudflare and live signed-out checks passed.

Added scrollable date and choice lists alongside existing native controls in record editors, filters, Search, Quick Capture and Gallery Manager. The lists fit short landscape viewports, and closing them preserves the underlying form.

## Open phone menus and dropdowns

Published from GitHub main at f8587bc. Cloudflare and live signed-out checks passed.

Open phone menus can scroll through their last option, even when a keyboard leaves very little space. Settings adds a searchable time zone list with wrapping labels and visible selection.

## Phone buttons and dropdowns

Published from GitHub main at f11171b. Cloudflare and live signed-out checks passed.

Improved phone dropdown spacing and touch targets. Save and Cancel wrap into separate rows when text needs more room, and navigation chevrons show which subsections are expanded.

## iPhone landscape and Home Screen

Published from GitHub main at 3bfdf39. Cloudflare and live signed-out checks passed.

Improved iPhone landscape and Home Screen layouts with safe-area spacing, a compact landscape toolbar and scrolling popups that keep close and form actions reachable.

## iPhone keyboard and forms

Published from GitHub main at 047e1d3. Cloudflare and live signed-out checks passed.

Forms and popups account for the visible area when the iPhone keyboard opens. Quick Capture and verification keep action buttons in reach, the phone dock steps aside during editing and sign-in fields use a larger phone type size.

## iPhone workspace layout

Published from GitHub main at 55617a3. Cloudflare and live signed-out checks passed.

Simplified Today and Sanctuary pages on phones with divided application lists, quieter toolbar controls and clearer section boundaries. Settings keeps lost-device guidance available on demand. Date filters share a row on narrow screens. Settings shows the latest release notes and links to the full history.

## Device sync and mobile navigation

Published through GitHub main and Cloudflare at 9313806. Live signed-out access checks passed.

Added optional encrypted device sync for structured records, explicit conflict decisions, device disconnect and a mobile-friendly settings panel. Added expandable Sanctuary menu subsections and simplified narrow-screen module headings.

## iPhone Home Screen · 24 December 2026

Released 3f280f8 to GitHub main and Cloudflare. Live signed-out checks passed.

Added a Safari installation guide, custom WILL OS Home Screen icons and a standalone launch into the existing /app sign-in flow. No new offline cache or automatic sync.

## V3.6 inner workspace live · 23 December 2026 UTC

V3.6 inner workspace shipped at 4c41825. The live homepage and stylesheet matched local artifacts. Phone navigation, gallery preview and dismissal, reduced motion and signed-out login passed. The app redirected to login, and session and gallery owner endpoints returned 401 with no-store. No live sign-in or personal records used.

## V3.6 inner workspace · 23 December 2026

Added consistent private module headers, parent navigation, Settings shortcuts, clearer record filters, stronger Codex view selection, improved tables and phone controls, and lighter inner-page transitions.

## V3.6 mobile navigation live · 23 December 2026 UTC

V3.6 mobile navigation shipped at 73df0dc. Live HTML and CSS matched the tested build. The phone launcher showed four complete cards at 390 × 844. Desktop and phone navigation and reduced motion passed. Login returned 200, /app redirected to login and session and owner gallery returned 401, all private and no-store. No sign-in or personal records used.

## V3.6 mobile navigation · 23 December 2026

Added a two-column phone launcher, improved touch navigation and a bottom menu with a fixed close control. Removed text fades from private dialogs and reduced page movement.

## V3.6 controls live · 23 December 2026 UTC

V3.6 controls shipped at 108c868. An early probe during rollout missed the new button. Once Cloudflare reported success, live HTML and CSS matched the local build, navigation and reduced motion passed, login returned 200, /app redirected to login and session and owner gallery returned 401 with private no-store headers. No live sign-in or account data used.

## V3.6 controls · 23 December 2026

Made primary actions clearer and improved hover, touch and keyboard feedback. Added grouped search shortcuts and clear search. Fixed record filtering and added Ctrl or Command + Enter to save a quick capture.

## V3.6 navigation live · 23 December 2026 UTC

Published the navigation and Quick capture update. Verified the live public fade, reduced motion and signed-out access through Chrome and HTTPS.

## V3.6 navigation · 23 December 2026

- Updated Life, Work and Developer Lab with illustrated headers and app descriptions. Streamlined Quick access and made hidden groups consistent.
- Added short page and dialog transitions with reduced-motion support. Protected reopened Quick capture forms from late close events.

## V3.6 UI release · 21 December 2026 UTC

Published the V3.6 interface update to WILL OS. Confirmed the live launcher, hover and reduced-motion behavior, login redirects and signed-out private endpoints. Me-Myself stayed unchanged.

## V3.6 UI and hover · 21 December 2026 UTC

- Added distinct line illustrations and directional hover feedback to the eight public launchers.
- Added a theme-aware landscape, icon shortcuts and aligned cards to Today. Corrected the workspace footer version to 3.6.
- Improved keyboard focus, active navigation and pressed states. Added regression coverage for pointer, keyboard, reduced motion, touch and tablet layouts.

## V3.6 release · 21 December 2026 UTC

- Released V3.6 from GitHub main to the existing WILL OS Worker. Verified the build version at 100% traffic and five signed-out production responses. Me-Myself stayed unchanged.

## V3.6 D · Independent restore checks

- Verify ordinary encrypted export and recovery across a full receiver browser restart with all categories populated. Compare every record, link and attachment and count writes.
- Check a separate local sign-in after closing the source. Add an optional offline worksheet that downloads a Markdown trial report without collecting personal entries.

## V3.6 C · Backup content comparison

- Distinguish a successful file open from the contents of a full backup. Count missing, changed and file-only records in English and Chinese without revealing titles.
- Invalidate comparisons on local changes and offer a fresh check. Stop an outdated export if the workspace changes while it is being prepared.

## V3.6 B · Draft decisions and local dates

- Show which entries will be lost before closing quick capture. Keep an opted-in converted tab draft or explicitly discard it. Warn on blocked removal.
- Update untouched dates and the default spending month across midnight. Preserve selected dates, historical filters, unsaved entries and retries.

## V3.6 A · Recurring task completion

- Apply edited dates and repeat settings when completing an open task. Link the next occurrence transactionally and show its date on Calendar and Today.
- Exercise all repeat choices, concurrent changes, retry and reopening using disposable tasks.

## V3.5 release · 21 December 2026 UTC

Released V3.5 A through D at cadb6c9 via the existing GitHub integration. Cloudflare served the verified version at 100% traffic. Signed-out checks passed. Physical recovery trials remain pending.

## V3.5 D · Capture and retry

- Keep the focused field and Save above a phone keyboard when the visible area shrinks. Explain invalid decimal amounts at the amount field.
- Focus Retry and show the error next to it after a failed save. Preserve the original entry and effective date. Keep the usual first field ready after success.
- Compare prior releases separately from the working tree with offline, synthetic task and expense batches.

## V3.5 C · Check this browser

- Clarify when file-only items still need selection. After import, open the bilingual checklist to review privacy, time zone, report language, accessibility and reminders.
- Keep existing browser preferences unless the owner changes a control. Remind the owner to check links, attachments and separate gallery copies.

## V3.5 B · Interrupted actions

- Clear the revoke password on submit and require a fresh review after an uncertain result. Refresh reports only the current session listing. Failed verification still locks the workspace.
- Distinguish unavailable gallery and Codex checks from failed uploads or executions. Keep the original queue and manual approvals.

## V3.5 A · Ordinary backup recovery

- Add a full encrypted export and restore test with linked rows, a dated report, attachment byte checks and a clean receiving profile.
- Separate the Windows results, offline practice, physical phone trials and account access in the recovery worksheet. No change to the backup format or reader.

## V3.4 release · 20 December 2026 UTC

Released milestones A through D at 8980843. Cloudflare served the verified Worker at 100% traffic. The protected draft experiment and offline recovery kit stay outside the production product.

## V3.4 D · Protected draft experiment and recovery decision

- Add an offline protected draft experiment outside the product and a separate recovery decision worksheet. Verify older and newer encrypted copies in empty profiles.
- Add a manual session refresh after uncertain revocation, simplify Journal save feedback and make the repeated-entry comparison reproducible.

## V3.4 C · Transfers and uncertain outcomes

- File-only items start unchecked. Keep reviewed choices while switching modes and stop if deletion evidence expires. Review note combinations and linked-record warnings before merging.
- Check an interrupted upload or turn without resending it. After a reload the gallery and Command Center explain what can still be verified.

## V3.4 B · Repeat capture and deliberate reports

- Keep the quick capture sheet ready for another entry. Retry failed writes and keep an unrelated tab draft when saving another capture type.
- Show the last confirmed report time, local storage warning and changes since that copy. Preserve the date, text and selection when saving fails.

## V3.4 A · Device loss and deletion safety

- Delete stops if the selected record changed or disappeared.
- Lost a device? now separates hosted access, browser inventory and file recovery. The standalone practice kit tests temporary storage and browser support before use.

## V3.3 release · 20 December 2026 UTC

Released Sanctuary milestones A through D and the two follow-ups at [de7b17a](https://github.com/ZWLIM11/will-os/commit/de7b17a72733e90d9ca093bdf22d1807ad5821a0) through the existing GitHub to Cloudflare integration. Signed-out checks passed. The recovery practice kit stays offline. No live vault migration or Me-Myself deployment.

## V3.3 Sanctuary · Safe retries and Undo · 20 December 2026

- A failed optional audit write now rolls back the Codex save. Retrying no longer creates an extra copy after this failure.
- Undo preserves a capture or recurring task when a journal, note revision or another task links to it. The editor distinguishes a linked item from a changed item or storage failure.

## V3.3 Sanctuary · Command Center follow-up · 20 December 2026

- Keep unsaved plans when a switch is cancelled. A failed save returns focus to the plan. Repeated taps save only once.
- Keep other tabs in their current mode. Explain when the browser cannot remember the planning preference.
- Keep a submitted prompt and attachments read-only while checking an uncertain turn. Confirm before replacing an unsent prompt with a template or saved task.

## V3.3 Sanctuary · D · 20 December 2026

- Added an offline practice kit that verifies independent recovery after closing the original browser profile. It uses a synthetic encrypted copy and a separate practice proof. The kit stays outside the application builds.
- Added explicit checks for rejected proofs, interrupted imports, stale writes, field and attachment equality, journal references, preferences and a sample draft. Leaving the recovery check mid-run now cancels the result. Live storage and sign-in remain unchanged.

## V3.3 Sanctuary · C · 20 December 2026

- Compare a note’s title and body separately and preview the combined note. File-only records now have a review list and an explicit warning about incomplete deletion history.
- Check uncertain gallery operations alongside the affected preview. A removed copy requires a new private staging decision.
- Plan on a phone or choose Plan only on this device. Save here adds a local task. A missing turn receipt requires a separate decision before another review and approval.

## V3.3 Sanctuary · B · 20 December 2026

- Expense capture starts with the MYR amount. Task and Note can carry compatible text when switching. Expense and Journal text stay separate. Details expand when needed.
- Unsaved edits get a leave warning on supported routes. Reports offer a dated local copy. Undo checks the full record for concurrent changes.
- Try the optional phone bar in Settings → Workspace. The existing menu remains the default.

## V3.3 Sanctuary · A · 20 December 2026

- Overview puts today's tasks, quick capture and a compact recovery summary first. Keep using your profile, widgets and shortcuts.
- Recovery now distinguishes requesting a download, reopening the exact file and comparing records. A comparison includes attachment contents and expires when the browser reloads or the workspace changes.
- Jump to export, import, comparison or device help from Overview. Reminder settings leave the underlying history visible. Device revocation explains which records stay on the device.
- The repository now opens with a shorter guide and a [documentation index](docs/README.md).

## V3.2 release · 19 December 2026 UTC

Released V3.2 at 8ec1910 through the existing main branch Cloudflare integration. Verified the deployed commit and signed-out routes. The offline rehearsal remains outside production.

## V3.2-E · Recovery rehearsal and release decision (local)

Added a standalone offline rehearsal for 1,001 synthetic records, a 2 MiB attachment, preferences and a draft. Tested recovery, interrupted rotation and phone-size keyboard navigation. Physical acceptance remains open. No new live vault or sync.


## V3.2-D · Gallery recovery and Codex devices (local)

Photo recovery resolves receipts against the current catalogue, flags missing copies and requests manual checks for history gaps. Phone planning stays local. Check last turn reads status without resending.


## V3.2-C · Reviewed transfers (local)

Added empty-browser guidance, masked field differences and optional 90-day deletion tracking with separate restore consent.


## V3.2-B · Matched backup evidence (local)

Unified backup scheduling, cross-tab updates and exact encrypted file checks. Settings separates full, partial and checkpoint evidence and detects changed record versions.


## V3.2-A · Report draft protection (local)

Choose Save a copy, Discard edits or Keep editing before replacing a modified journal report.


## V3.1 release · 15 December 2026

Published V3.0 and V3.1 workspace updates through GitHub main and Cloudflare. Calendar uses sample events. The encryption and recovery policy prototypes remain isolated in tests.


## V3.1-D · browser vault rehearsal · 15 December 2026

Added a disposable browser test for recovery, automatic and cross-tab lock, aborted transactions and rotation. Existing saved data and sign-in stay unchanged.


## V3.1-C · local Calendar preparation

Select simulated primary Calendar events to display in Overview. Calendar stays disconnected from Google. Corrected annual summary wording.


## V3.1-B · weekly and annual review

Choose weekly tasks, learning and journal entries without repeating linked titles. Explore visible activity by month in Personal Wrapped. Adjust reminder lead times and snooze until tomorrow.


## V3.1-A · isolated trust research

Recorded device and encryption priorities. Added test-only recovery and encrypted migration prototypes. No sign-in or user storage changes.


## V3.0-C · locally tested · 14 December 2026

Added multi-photo queues, private draft uploads, public review, interrupted upload reconciliation and encrypted gallery files for processed copies. Added PC connection diagnostics, exact Codex request review, pre-turn usage when available, checkpoint prompts and partial-output warnings. Quick capture opens on the title field. No new service or database migration. Local feature branch only.


## V3.0-B · daily workspace

Added opt-in daily snapshots, report selection and local saved copies, today’s spending, priority labels, undo and consistent time zone handling.


## V3.0-A · local recovery

Added encrypted coverage, preview and checked transactional merge. Full replacement requires a saved matching checkpoint. Fixed record editor focus timing.


## V3 baseline · 14 December 2026

Recorded the V3 baseline and gated roadmap.


## Released · 14 December 2026

The private Gallery Manager and public Photography feed are live on Me-Myself 29c2ee0 and WILL OS ccb0e44.


## Me-Myself Gallery Manager · 14 December 2026

Open Archive → Gallery Manager to choose an image from your device or private archive. Review the resized copy, add a title and alt text, and save a private cloud draft or publish to Me-Myself. You can replace, reorder, unpublish or delete gallery copies without changing your originals.


## Released · 14 December 2026

The homepage layout and wording updates are live on Me-Myself 2fbf21b and WILL OS fa9f9b0.


## Interface and wording · 14 December 2026

The public site now describes each project and gallery collection more clearly. Settings shows the same four themes as Me-Myself and keeps your saved appearance. Calendar, fitness, spending and project summaries now distinguish missing information from a recorded result.

## Released · 14 December 2026

WILL ecosystem v1 is live on Me-Myself 3bc3868 and WILL OS f97280a. Both Cloudflare builds and cross-site production checks passed.

## Preview · WILL ecosystem v1 · 14 December 2026

Added framework-independent tokens and navigation, four static variants per public route and accessible switchers. Identity links stay in the same tab and carry only a palette. Private preferences and session checks remain local to Sanctuary. Cross-site preview checks passed.


## In-page Codex · 14 December 2026

Released 833fb13 on GitHub main and Cloudflare. Verified public files and signed-out access controls after deployment. Installed and launched the per-user Windows Startup shortcut and updated the GitHub About instructions. Authenticated browser testing used a local Worker with simulated Codex turns.

The signed-in Command Center opens directly into chat. Added conversation navigation, prompt shortcuts, editable source copies, a change preview and transcript export. Windows starts a per-user tray companion that validates a one-use owner grant before each run. The installed Codex CLI remains responsible for ChatGPT sign-in. No automatic tasks or API-key mode.

## Local Codex · 14 December 2026

Cloudflare deployed main dfca904. Verified the public files, signed-out private routes, absent production runtime and local pairing boundary.

Added a Windows launcher and a paired Command Center on codex.localhost. Each approved request uses installed Codex with ChatGPT sign-in and available usage checks. Supports reviewed source attachments, streamed responses, in-session follow-ups, cancellation, local copy and export. Tools and repository writes are denied. The hosted app provides a local link and setup instructions. The Worker has no runtime endpoint.

## V2 · 14 December 2026 · Cloudflare production

Released 2500270 from main with owner approval. The extended sessions, redesigned public launcher, private workflows and manual Codex Command Center are live. Existing sessions require sign-in again. Enrolled passwords remain valid. All five public routes and the signed-out private boundary passed production checks. See PROGRESS.md for remaining owner-only checks.

## Phase 1 · 0.1 · 2026-12-13

Separated public and private builds, registry, responsive shell, settings, identity launcher, signed-token guard, documentation and test harness. Me-Myself HTTP 200 read-only.

Limitations — Access middleware tested with ephemeral signing keys only. No hosted preview, owner sign-in or logout test. Public showcase awaits approved material.

## Phase 2 · 0.2 · 2026-12-13

Added MYR ledger and budgets, savings, manually entered payroll, subscription dates, agenda, goals, quick notes, fitness, Dexie and encrypted selective backup.

Limitations — Statutory computations await official year-specific rules. No closed-app alerts, automatic recurring postings, investment projections or sensitive-data approval. Excel writer pinned to 4.1.1 after audit findings on 4.1.13.

## Phase 3 · 0.3 · 2026-12-13

Implemented session-only spreadsheet mapping and review, local templates, bilingual report compilation, safe Markdown with backlinks, PDFs and flashcards.

Limitations — Trusted small workbooks only. No DuckDB, OCR, PDF report generation or employer data. See architecture for limits.

## Phase 4 · 0.4 · 2026-12-13

Added timed worker utilities, synthetic HTTP tester, snippets, tracked project links and site checks, private careers and résumé drafts, reusable prompt templates.

Limitations — GitHub list and project stages are manual. No remote Cloudflare statuses, scheduled monitoring, unrestricted API targets or automatic publishing.

## Phase 5 · 0.5 · 2026-12-13

Added year-based photo and document collections, timeline, local Story exports, travel, wardrobe, decision scores, offline PWA opt-in, workspace profiles, read-only calendar adapter and synthetic consent.

Limitations — Google OAuth wiring and real account validation blocked. Phone hardware, assistive technology and multi-browser validation outstanding. No automatic gallery publication or video editing.

## Phase 6 · 1.0-local · 2026-12-13

Added permission-scoped Companion, local date summaries and Wrapped, opt-in private search, ranked text excerpts and study prompts, manual market series, cost simulations and selective encrypted merge.

Limitations — No external AI or cloud sync. File-based merge only. No credentials or automatic service activation. Keep all release gates closed.
## 1.0-local review · 2026-12-13
- Corrected heading levels in Life, Work and Developer Lab. Added direct links to the verified Me-Myself project and playground anchors.
- Validated backup content for money fields, attachment types and column definitions. Added a private staging handler and explicit OAuth consent adapter with injected credentials and no default network integration.
- Added Browser AI for a ready model only. No automatic model download. Added all-route accessibility and layout checks, fitness edits and Studio validation regression tests.
- Verified clean-clone installation and the 22-case suite in Edge as well as Chrome. Added portable Git bundle recovery instructions.

## Cloudflare public build · 2026-12-13
- Added npm run build:public, static entry points for all five public routes, a 404 page and Cloudflare response headers. The public Vite build rejects imports from private workspace directories.
- Moved automated browser checks to separate loopback ports so they can run while the local preview is open. No hosted deployment was performed.

## Sanctuary and Cloudflare Workers Builds · 2026-12-13
- Added local owner enrollment with a salted scrypt verifier, a Windows launcher, throttled sign-in, expiring sessions, sign-out and cross-tab locking. The separate demonstration stays available for synthetic work.
- Built an independent owner-only Worker with signed Access checks on pages, assets and session requests. Removed offline caching and demo API access from protected builds. Added local and synthetic identity tests.
- Fixed the Wrangler Vite configuration error by declaring the public assets directory and 404 handling explicitly. Pinned Wrangler 4.173.1, added separate public and private dry runs and guarded the public build against a broader deployment directory. No live Access policy was enabled.

## Public release · 2026-12-13
- Merged be5bae4 into main with owner approval. Cloudflare published [WILL OS](https://will-os.limziwei2004.workers.dev/) from dist/public. Verified the five public routes, security headers, both asset contents and nine 404 responses on the live site.
- Me-Myself remains on its original host. The private workspace remains local.

## Connected site · 2026-12-13
- Rebuilt the public identity as five static, script-free pages with a moonlit landscape, illustrated navigation, active page cues and a Sanctuary entrance. Preserved Me-Myself and the local dashboard.
- Added server-side owner setup, password verification, rate limiting, 30-minute revocable sessions and private file protection on the existing Worker. The one-time activation proof stays with the original Windows account. No public signup, browser record sync or private static directory.
- Added isolated Cloudflare runtime acceptance, responsive and accessibility tests. See PROGRESS.md and docs/SANCTUARY.md for checks and setup.

### Release verification
Cloudflare deployed main 9e3a7db to the existing will-os hostname. Verified five live public pages, responsive widths, static security headers, direct login redirects and denied private files and session API. First sign-in reserved for the owner.

## Owner sign-in repair · 2026-12-13
Switched password verification to a portable server-side PBKDF2 implementation at the existing work factor. The setup page checks runtime support before prompting the owner. Transient failures now provide a retry link. Existing activation and password records remain valid.

Cloudflare deployed 2213947. Live setup self-check and signed-out route protection passed. Owner submission pending.

## 2.0.0-dev · 13 December 2026

Integrated the V2 specification and eight-stage roadmap. Preserved phase history and the connected release.

### 2.0.0-dev.1 · 13 December 2026

Shared server/sessions.mjs for hosted and loopback sign-in, expiring signed activation, password and device controls, cross-tab locking and backup reauthentication in Session.tsx. Existing credentials preserved. New setup codes expire in 15 minutes. Old sessions and unused legacy setup codes cannot be reused on V2.

### 2.0.0-dev.2 · 13 December 2026

src/identity.ts and public.tsx register eight public launch destinations, a project preview, a keyboard lightbox for original lake studies and public metadata. Books, Steam and photography stay on their verified Me-Myself anchors pending explicit asset permission.

### 2.0.0-dev.3 · 13 December 2026

Daily.tsx, Capture.tsx and Layout.tsx add Malaysia greeting, local agenda, spending, learning, renewals, project cards, daily counts, profile-specific ordering, opt-in unencrypted task/note tab draft and undo guarded against edits.

### 2.0.0-dev.4 · 13 December 2026

Added Finance annual and monthly reports, manual EPF entries and balance snapshots, career progression, recurring agenda transactions, workout trends, saved Studio pipelines, keyboard cells, exports, bookmarks, learning logs, scheduled flashcard reviews and ten body revisions per note. Journal already supports editable bilingual daily, weekly and monthly text/Markdown. Local imports remain values only.

### 2.0.0-dev.5 · 13 December 2026

Added Controls.tsx, keyboard commands and private search by type, favorites, recent apps, profile-specific navigation, Silver, Ivory and Obsidian, in-app reminders, read and dismiss preferences.

### 2.0.0-dev.6 · 13 December 2026

Codex.tsx and codexModel.ts add private Level A project profiles, manual task and release board, recovery templates, reviewed Markdown imports, optional metadata audit and official launcher. scripts/codex-probe.mjs is terminal-only.

### 2.0.0-dev.7 · 13 December 2026

Collections.tsx adds manual movies, series, books and games, inventory linked to private PDFs and archive photos, warranty reminders, travel and food visits with offline coordinate plot, month and annual summaries. Creative.tsx adds crop alignment, zoom, neutral backgrounds and square highlight covers. Existing local Companion, timeline and separate publication copies preserved.

### 2.0.0-dev.8 · 14 December 2026

Added separate loopback V2 preview, paid renewal recording, concurrency checks before restore and erase, a monotonic session countdown, and deferred workspace loading after session verification. Added expiry, reauthentication, damaged backup, workflow and private route regression checks. V2 remains a development branch.
