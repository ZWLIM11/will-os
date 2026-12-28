# WILL OS

## Editing private photos and installing WILL OS

Carry forward the verified sharing release at bd352dc. The owner approved publishing only the tested Gallery and iPhone shortcut changes through main. Keep the optional Expo development project separate. Never sign, enroll a device, publish to Expo, start a paid service or access real photos for testing.

Archive and Gallery open the same Creative Studio from a card or the active full-screen photo. Keep the photo in memory. Archive inserts a fresh local record with db.rows.add. A hosted copy requires explicit confirmation, sanitized JPEGs, an empty target ID, the source catalogue revision and a unique operation per rendered export. Verify the receipt before reporting success. Never promote the copy or pass the original ID to an update. Regression tests live in tests/photo-viewer.spec.ts and tests/gallery.ts via tests/connected.spec.ts.

Keep /install script-free and the Safari route available without a profile. Only the public icon and fixed HTTPS /app URL belong in the optional unsigned profile. It must contain exactly one removable Web Clip and allow profile removal. No device enrollment, certificates, permissions, credentials, tracking or redirects. Test its actual content type with the local Worker and verify it again after deployment. See docs/IPHONE_INSTALL.md.

## Save and share on iPhone

Published from GitHub main at bd352dc. Cloudflare and signed-out checks passed. Carry docs/iphone-studio-share-release forward.

Keep the share payload limited to the exported image. Prepare the file before the Share tap and call the Web Share API directly in that handler. Preserve the download alternative and never claim that iOS saved a photo. Use a simulated native sheet and synthetic images for automation. A resolved share promise cannot verify a Photos library entry. Check actual Photos behavior separately on hardware.

## Creative Studio on iPhone

Published from GitHub main at cae657b. Cloudflare and live signed-out checks passed. Carry docs/iphone-creative-studio-release forward.

Creative Studio uses the same local canvas for crop preview and export. Keep selection cues outside the canvas. Preserve safe areas, the always-available toolbar and independent settings scrolling in the full-screen editor. Use synthetic images in a disposable profile and verify the file pixels.

Run `npm run build` before running the browser tests separately. Plain Vite builds skip the offline demo files. The editor tests in `tests/creative-studio.spec.ts` and viewer tests in `tests/photo-viewer.spec.ts` share touch input via `tests/photoTouch.ts`. Keep a vertical swipe over a slider separate from a horizontal adjustment. Native range inputs can move on contact before the browser cancels the gesture to scroll.

## Full-screen photo previews

Published from GitHub main at dddc5f9. Cloudflare and live signed-out checks passed. Carry docs/iphone-photo-viewer-release forward.

Use PhotoPreview for private Archive and Gallery images. Keep navigation scoped to visible photos. Only the active image should load at full resolution. Keep the close control outside the transformed surface and test with synthetic files.

## iPhone gallery and file uploads

Published from GitHub main at f0d0463. Cloudflare and live signed-out checks passed. Carry docs/iphone-gallery-upload-release forward.

Keep the platform file chooser and explicit private save and public publish decisions. GalleryDecision uses the shared dialog viewport and scrolls the text and actions together. Avoid nesting a list viewport inside this short confirmation. Exercise file selection, draft save and cancel with synthetic images only. Never test by uploading to production.

## iPhone date, category and filter pickers

Published from GitHub main at 0a2b07f. Cloudflare and live signed-out checks passed. Carry docs/phone-record-pickers-release forward.

Use src/components/Pickers.tsx for shared browse controls. Keep native inputs and selects available. Modal portals must contain Escape, form key events and close events so parent Search, Capture and Recovery dialogs preserve their state. Use synthetic landscape and standalone tests before release.

## Open phone menus and dropdowns

Published from GitHub main at f8587bc. Cloudflare and live signed-out checks passed. Carry docs/phone-open-menus-release forward.

The open-menu layout is in src/phone-controls.css and uses src/app/keyboard.ts to size scroll regions. Preserve native selects alongside the searchable time zone list. Check pointer hit-testing and nested scroll boundaries with synthetic browser profiles. Physical iPhone picker and keyboard checks remain separate.

## Phone buttons and dropdowns

Published from GitHub main at f11171b. Cloudflare and live signed-out checks passed. Carry docs/phone-controls-release forward.

Use src/phone-controls.css for mobile picker and action fit. Keep native selects, visible focus, forced-colors behavior and section links separate from chevron buttons. Test 320 px, long option values and enlarged text without using real owner data.

## iPhone landscape and Home Screen

Published from GitHub main at 3bfdf39. Cloudflare and live signed-out checks passed. Carry docs/iphone-landscape-release forward.

Use the safe-area variables and short landscape rules in src/keyboard.css. The hosted sign-in page applies its own safe-area padding and remains script-free. Use test insets and a Chromium app window for local checks. Keep physical iPhone Home Screen evidence separate from those simulations.

## iPhone keyboard and forms

Published from GitHub main at 047e1d3. Cloudflare and live signed-out checks passed. Carry docs/iphone-keyboard-release forward.

Use src/app/keyboard.ts and src/keyboard.css for Safari visual viewport adjustments shared by forms and dialogs. Preserve native focus, text, zoom, authentication and modal cancel behavior. The hosted login stays script-free. Test with synthetic storage and report emulation separately from physical iPhone results.

## iPhone workspace layout

Published from GitHub main at 55617a3. Cloudflare and live signed-out checks passed. Carry docs/iphone-workspace-release forward.

Phone layout work spans src/interactions.css, src/inner.css and src/actions.css. Preserve module links, controls, state, Settings fragment targets and protected navigation. Rehearse with expandable panels and synthetic records in disposable profiles. Use browser emulation as evidence separate from a physical iPhone.

## Device sync and mobile navigation

Published through GitHub main and Cloudflare at 9313806. Live signed-out access checks passed. Carry docs/workspace-sync-release forward.

Use docs/DEVICE_SYNC.md. Keep sync owner-only and opt-in. Preserve the standalone and demo stores, existing rows, revocation and independent backups. Treat the first connection, deletion conflicts and closed-app behavior as separate cases. Use synthetic fixtures, avoid logging payloads and keep the local key non-exportable. Deploy only under the approved rollout.

## iPhone Home Screen · 24 December 2026

Released 3f280f8 to GitHub main and Cloudflare. Live signed-out checks passed. Carry forward docs/iphone-release. Obtain fresh approval for any further production change.

Keep the hosted install metadata in scripts/iphone.mjs, the public allowlist in scripts/public.mjs and the connected login and shell injection in scripts/connected.mjs. Preserve the /app authentication gate, no-store responses and separation from the offline demo and standalone private build. Render design/iphone/icon.svg at 180, 192 and 512 CSS pixels at device scale 1 when updating icons. Run tests/iphone.spec.ts and tests/connected.spec.ts. Production approval covers only this rollout.

## V3.6 inner workspace live · 23 December 2026 UTC

V3.6 inner workspace released at 4c41825. Carry forward docs/v3.6-inner-release. Obtain separate approval before future production changes.

## V3.6 inner workspace · 23 December 2026

Use src/inner.css for private module layouts and src/hub.css for public pages. Keep parent links inside React Router, respect hidden groups, retain data notices and preserve edits when filters change. Run tests/inner.spec.ts and tests/public-inner.spec.ts alongside the recovery, accessibility and editor suites. Never use real owner records for screenshots.

## V3.6 mobile navigation live · 23 December 2026 UTC

V3.6 mobile navigation released at 73df0dc. Carry forward docs/v3.6-mobile-release. Obtain separate approval before future production changes.

## V3.6 mobile navigation · 23 December 2026

Run tests/mobile-flow.spec.ts and tests/actions.spec.ts on phone changes. Keep the public build static. Use the destination heading to verify the route is ready before the next action. Preserve modal text contrast throughout entry and keep close outside the scrolling menu list.

## V3.6 controls live · 23 December 2026 UTC

V3.6 controls released at 108c868. Carry forward docs/v3.6-actions-release. Obtain separate approval before future production changes.

## V3.6 controls · 23 December 2026

Run tests/actions.spec.ts alongside shell, interactions and capture checks. Keep record-type selection inside search, shortcuts IME-safe and submissions on the normal validation path. Preserve public script-free links and keep private assets behind owner authentication.

## V3.6 navigation live · 23 December 2026 UTC

The approved UI rollout shipped at d121950. Carry forward docs/v3.6-navigation-release. Future production updates require separate authorization. Me-Myself's isolated CY Uniform guest desk shipped independently in its own repository.

## V3.6 navigation · 23 December 2026

Keep public navigation script-free. Avoid cross-document view transitions at the login boundary. Animate only the incoming content and honor reduced motion. Do not snapshot private screens. Keep dialog cleanup synchronous and ignore stale close events when a new capture is open. Run navigation, interaction, overview keyboard and connected owner tests with disposable profiles.

## V3.6 UI release · 21 December 2026 UTC

The owner-approved UI release shipped through GitHub main at 4449c12. Carry this release note forward from docs/v3.6-ui-release. Future production changes require separate approval. Keep physical device trials separate from emulation and synthetic sign-in tests.

## V3.6 UI and hover · 21 December 2026 UTC

Keep the public site static and script-free. Preserve all eight launchers, their destination types, current-location and focus cues. Keep hover movement inside precise-pointer and motion media queries. Honor the private motion preference too. Today uses a container query for the capture group. Check the Professional profile, 320px, tablet and doubled text in tests/interactions.spec.ts and tests/overview-access.spec.ts. Use synthetic profiles only. The owner approved this tested WILL OS UI rollout through main. Leave Me-Myself unchanged.

## V3.6 release · 21 December 2026 UTC

V3.6 shipped from main at 0b1d3fa to the existing WILL OS Worker. The owner approved this release, superseding the earlier local-only hold for V3.6. Carry docs/v3.6-release forward next time. Physical phone trials are still open. New production changes, paid services, account enrollment, migration and sync need separate authorization.

## V3.6 D · Independent restore checks

V3.6 A through D are implemented and tested locally on feature/v3.6-sanctuary. Read [V3.6](docs/V36_SANCTUARY.md) and the newest progress entry before resuming. Keep main and deployment unchanged absent release authorization. Use Node 24 and disposable profiles. Run restart, private, recovery and loss suites sequentially by browser. After Playwright, generate rehearsal:v34 and rehearsal:v36 last. Do not commit generated HTML, practice files, local trial reports or profiles. V3.6 adds a manual observations worksheet. Do not equate a desktop exercise or a synthetic local sign-in with phone or production acceptance.

## V3.6 C · Backup content comparison

Use [C](docs/V36_SANCTUARY.md). Keep comparison counts in memory. Only compare full snapshots with validated unique IDs. A file fingerprint never establishes that current contents match. Leave import selection, replacement approval, reminder timing and transactional stale checks independent. Cover counts, peer edits during export and comparison, focus and both languages.

## V3.6 B · Draft decisions and local dates

See [B](docs/V36_SANCTUARY.md). Run tests/capture-choice.spec.ts and the existing retry, editor and transaction tests. Keep the active and parked draft identities separate from unrelated retained copies. Do not persist expenses or journals. A deliberate date, unsaved input and a failed write survive rollover. Test with the workspace time zone.

## V3.6 A · Recurring task completion

Use [the V3.6 procedure](docs/V36_SANCTUARY.md) and latest PROGRESS entry. Local A through D in sequence from 4577388. Keep the two master plans identical. Inspect npm run check:cloudflare for dry runs only. Run lint, types, unit, security, audit, builds, relevant Chrome and Edge checks per checkpoint. Run rehearsal:v34 after browser suites. Use disposable fixtures only and log no personal contents or secrets. No release, live uploads, provider calls, migration, sync or paid access. Route open-to-done edits through complete and preserve the persisted successor link. See tests/recurrence.spec.ts.

## V3.5 release · 21 December 2026 UTC

The owner approved V3.5 on main. Cloudflare served cadb6c9 at 100% traffic. This supersedes the V3.5 local-only deployment hold below for this release. Carry forward docs/v3.5-release at the next development checkpoint. Keep physical acceptance distinct from rollout. New production changes, live migration, sync, enrollment and paid services still need separate authorization.

## V3.5 D · Capture reliability

Use npm run compare:capture for the historical 3.3/3.4 baseline and npm run compare:capture -- --candidate --extended for ten independent 3.4/working-tree openings per condition. Use the original commit objects and run separately from browser suites. Do not treat simulated viewport resizing, composition events or automated input as physical phone or human speed evidence. Keep Retry focused after write failures and preserve title, details, date and amount until a successful write. See tests/repeat.spec.ts, editor-safety.spec.ts and transaction-safety.spec.ts.

## V3.5 C · Receiver preferences

Keep the post-import review local to the successful transfer, masked even when preview masking is off. Reuse BrowserPreferences. Never import settings or verification history. Test the receiver in both languages with partial and full files, keyboard return and 320px reflow in tests/recovery.spec.ts.

## V3.5 B · Uncertain actions

Run tests/session-interruption.spec.ts, connected.spec.ts, private.spec.ts and codex-local.spec.ts with synthetic identities. The status buttons must not trigger activity renewal. A lost reply after the browser accepted the rotated cookie can be checked. If the owner session cannot be verified, lock and report uncertainty. Never log or persist identifiers or request bodies.

## V3.5 · Private Sanctuary

The owner requested A through D locally, in sequence. Continue on feature/v3.5-sanctuary from the V3.4 release record e02d7f8. Follow docs/V35_SANCTUARY.md. Preserve unrelated work. Test each checkpoint with npm run verify, npm audit, both Worker dry runs and focused Edge. Run the V3.4 rehearsal generator last. Keep ordinary .will tests, practice kits, hardware trials and account access separate. Use disposable profiles and local synthetic fixtures. Keep generated materials, personal content and secrets out of commits, traces and logs. No push, deployment, paid access, real account, live upload, companion turn, enrollment, migration or sync in this scope.

## V3.4 release · 20 December 2026 UTC

V3.4 shipped from GitHub main at 8980843 after owner approval. This supersedes the local-only release instructions below for V3.4. Carry this release record forward from docs/v3.4-release. Production draft encryption remains off. Keep new releases, enrollment, migration and sync subject to separate owner approval.

## V3.4 D · Protected draft experiment and recovery decision

Start with [V3.4](docs/V34_RECOVERY.md) and the latest progress entry. No push, release or real account actions in this scope. Validate with npm run verify, both Wrangler dry runs, focused Edge Playwright with WILL_BROWSER=edge, then npm run rehearsal:v34. Use npm run compare:capture separately for an offline synthetic comparison against de7b17a. Keep the lab in tests only. Do not activate live draft encryption, migration, enrollment or sync. No physical success may be inferred from a browser viewport.

## V3.4 C · Transfers and uncertain outcomes

Preserve the explicit inclusion set, fresh replacement approval and transactional stale check. Keep request IDs in memory. Test gallery and Codex only against local doubles. Run recovery, connected and codex-local suites after changes. See docs/V34_RECOVERY.md.

## V3.4 B · Repeat capture and deliberate reports

Run tests/repeat.spec.ts with the draft, editor and transaction suites. Preserve opt-in tab draft identity across task/note conversion and existing unencrypted report rows. Follow the human worksheet in docs/V34_RECOVERY.md before claiming a speed improvement. No new persistent draft storage.

## V3.4 A · Device loss and deletion safety

Work locally on feature/v3.4-recovery. The owner requested A through D sequentially. Follow docs/V34_RECOVERY.md and the latest progress entry. Synthetic disposable profiles and mock services only. No release, push, real imports, paid access, provider calls, new retention policy or migration. Verify and checkpoint each milestone. Protect the current row and its revisions inside the delete transaction. The diagnostic and practice files stay outside the product.

## V3.3 release · 20 December 2026 UTC

V3.3 shipped to the existing WILL OS Worker from GitHub main at de7b17a. This release supersedes the earlier local-only and branch-only instructions for A through D. Future production releases, account enrollment, migration, automatic sync and plaintext retirement still require separate approval. Carry this release record into the next development branch.

## V3.3 recovery decision

Hold production migration, sync, new enrollment and plaintext retirement. For the synthetic laptop-loss exercise follow [the recovery guide](docs/V33_RECOVERY.md) and use npm run rehearsal:v33 after all Playwright runs. The standalone output belongs outside dist and outside public hosting. Keep test material, operation IDs, personal records and credentials out of commits. Only test isolated profiles. Re-run tests/loss.spec.ts and tests/vault.spec.ts when changing the fixture. Record actual phone acceptance separately from browser emulation.

## V3.3 Sanctuary · local milestones A–D

Read [the Sanctuary brief](docs/plans/WILL_OS_V3_3_SANCTUARY.md) and [recovery rules](docs/RECOVERY.md) before changing Overview or backup evidence. Historical V3 plans moved to docs/plans. Retain the two identical master plan files and the legacy progress count. Use the [documentation index](docs/README.md) for procedures.

Keep this work on feature/v3.3-sanctuary. Use disposable local profiles and synthetic files. The owner requested publishing this reviewed branch to GitHub. Keep main untouched. No merge, deployment, real accounts, real backups, companion turns or migration under this scope. The owner authorized B, then C, then D locally after A. Validate and checkpoint each in order. Keep optional audit entries and their Codex writes in the same transaction. Undo must check row contents and links before deletion. Run tests/transaction-safety.spec.ts for both. Keep bottom navigation opt-in. No new persistent draft types. Keep the loss rehearsal outside application builds. A physical-device or recovery evidence gap means hold migration. Keep all existing routes and public assets intact.

For C only compose note title/body after explicit selection. Keep references, attachments and other types on their existing validation paths. Keep the deletion history optional. Use the original operation ID only for the same queued upload. Never resend a Codex prompt to check status. Keep unsent prompts in memory. A change of preference from another tab must never connect a planning editor or discard its text. Test project and tab changes, unavailable storage and uncertain replies with the offline adapter.

Use the shared recovery model. File identity, successful reopening, content comparison, reminder timing, imports and restore practice are separate facts. IDs and update times may disprove equality. Only a validated full-file comparison against a fresh consistent snapshot can establish a match. Discard stale comparisons. Never persist comparison state or suppress factual evidence with alerts. Test phone and laptop widths, masked accessible names and focus. Run npm run verify and confirm both check:cloudflare invocations remain dry runs before running them.

## V3.2 release · 19 December 2026 UTC

V3.2 shipped from GitHub main at 8ec1910. Release approval covered the existing WILL OS Worker only. Keep new deployments, real account enrollment, migration, live calendar access and automatic sync separate. Bring this local release record forward when starting the next feature.

## V3.2-E · Recovery rehearsal and release decision (local)

Local V3.2 milestones A through D are complete. E is limited to disposable profiles until real device acceptance. Follow docs/V32_READINESS.md. The standalone rehearsal must stay outside app builds. Generate it with npm run rehearsal:v32. Real enrollment, destructive changes, sync, Google access, payment and release each need separate authority.


## V3.2-D · Gallery recovery and Codex devices (local)

Owner receipts accept both [operation, target] and [operation, target, source]. Preserve stable retry IDs, private staging and separate publishing. Keep phone planning offline and check uncertain turns without resending.


## V3.2-C · Reviewed transfers (local)

Deletion tracking is experimental and opt-in. Keep it local, capped, separate from backups and disabled on erase. See docs/RECOVERY.md.


## V3.2-B · Matched backup evidence (local)

Use backupStatus.ts for every reminder. Keep optional preferences compatible and verification separate from test restores.


## V3.2-A · Report draft protection (local)

Use feature/v3.2 from main 69af6c6 with release evidence 6821513. The owner requested all milestones in docs/V32_REVIEW.md sequentially. Keep draft edits in memory and preserve the original date if saving fails. No deployment, live accounts, purchases or real migrations.


## V3.1 release · 15 December 2026

GitHub main and Cloudflare production are verified at 69af6c6. This authorization covered publishing WILL OS only. The current release supersedes earlier pending deployment gates for this revision only. Keep new releases, Windows installs, real Google OAuth, MFA, vault migration, model usage and automatic sync subject to separate approval. Carry these release notes into the next approved development branch.


## V3.1-D · browser vault rehearsal · 15 December 2026

V3.1 local checkpoints on feature/v3-continuity are 51fc5bf (trust), fbeafc6 (reviews), d8c1d46 (Calendar) and the browser rehearsal introducing this entry. The vault fixture must remain under tests only. No production migration, MFA, provider sign-in, sync, installation or publication approved.


## V3.1-C · local Calendar preparation

CalendarSession lives only under Workspace. The real Google client remains disconnected. Never enable OAuth, token requests, MFA, data migration or a release based on simulation approval. See docs/V31_CALENDAR.md.


## V3.1-B · weekly and annual review

Weekly Review requires explicit selection. Keep linked journal snapshots authoritative and mask source titles. Exclude hidden categories from summaries and CSV. Notifications run only while the app is open.


## V3.1-A · isolated trust research

Read docs/V31_TRUST.md. Windows and phone first. Plan whole private workspace protection, then future automatic sync. tests/trust.test.ts and tests/vault.test.ts are disposable models only. Never import them from a Worker or client.


## V3.0-C · locally tested · 14 December 2026

Use docs/ROADMAP_V3.md and docs/V3_ACCEPTANCE.md. Keep .willphotos separate from the workspace reader. Omit the AES-GCM additionalData property entirely on legacy workspace paths. Never expose gallery receipts to visitors or auto-publish recovered drafts. Keep per-turn Codex approval, privacy filtering and unknown usage states. Use synthetic Workerd and companion fixtures only until new owner approval. No live release, Windows install or V3.1 configuration under previous approvals.


## V3.0-B · daily workspace

Keep work report sources limited to explicit task, learning and note choices. Linked snapshot text is historical. Companion must filter permissions before summary calculations. Preserve optional source IDs, dates and timestamps in edits.


## V3.0-A · local recovery

Preserve the v1 reader, v2 authenticated coverage, default merge and verified checkpoint requirement. Read docs/RECOVERY.md. Avoid exposing masked titles. Keep strict session and origin checks. Tests use fresh browser profiles only.


## V3 baseline · 14 December 2026

Continue locally on feature/v3-continuity. Use V3_ROADMAP.md in docs, the root V3 brief and plan. Work on disposable synthetic profiles only. No production, account, live provider, sync, paid service or real model authorization here. Keep Me-Myself at its later Ivory release.


Live on 14 December 2026 — Me-Myself 29c2ee0 and WILL OS ccb0e44. Production checks passed. See PROGRESS.md. The approval covered this release. Keep later production changes subject to approval. Carry this documentation forward with the next approved merge.


## Gallery Manager · 14 December 2026

The owner approved deploying the tested gallery integration to both sites with separate Cloudflare storage on the existing plan. See docs/GALLERY.md. Keep PhotoLibrary separate from OwnerAccount. Never send private archive files, EXIF, credentials or test photos to the live gallery. Run the connected Workerd tests with synthetic data. Preserve both SQLite migration tags.


Live on 14 December 2026 — Me-Myself 2fbf21b and WILL OS fa9f9b0. Production checks passed. See PROGRESS.md. The approval covered this release. Keep later production changes subject to approval. Carry this documentation forward with the next approved merge.


## Interface review · 14 December 2026

The owner approved these UI and wording updates for both production sites after testing. Preserve the four shared appearance options and legacy Dark and Light migration. Check all registered workspace routes using synthetic data. Keep the Me-Myself hero tests at 13 sizes and verify the cross-site palette round trip. Older deployment notes below are historical.


Current release on 14 December 2026 is WILL OS f97280a and Me-Myself 3bc3868. The owner approved both merges and production deployments after preview testing. Earlier preview-only gates below are historical. See PROGRESS.md for live checks. Keep future production changes subject to approval.

## Design branch · 14 December 2026

The owner authorized both public designs on feature/will-ecosystem, including edits to Me-Myself and isolated public Cloudflare previews. Production and merges remain gated. WILL OS owns design/v1.css and design/v1.mjs. See docs/DESIGN_SYSTEM.md and PROGRESS.md. Keep public pages script-free and share only the theme name. No private files or bindings on preview Workers. Keep the installed companion unchanged.

The owner authorized the integrated Codex workspace, current-user Windows startup and deploying the tested integration. Installed the tray from npm run install:companion. It is separate from the checkout. Quit and reinstall for future tested desktop updates. Do not start model turns in tests. Keep port 4179 loopback-only and require a scoped owner grant. Keep the 4178 fallback and 4287 mock separate. Review docs/CODEX_INTEGRATION.md and PROGRESS.md.
Current release on 14 December 2026 is 833fb13. GitHub main and Cloudflare confirmed the integrated Command Center. The Windows tray starts at user sign-in and opens from the Start menu as WILL OS Codex. PowerShell and a pairing code are only for the optional manual 4178 launcher. Never capture the code. See PROGRESS.md for live checks and pending owner acceptance. Carry this report on docs/public-release until the next approved release.
Run Codex only through the dedicated local companion. Keep real execution out of the hosted Worker, demo, normal Sanctuary and automated test suite. The two synthetic ChatGPT turns on 14 December were used. Do not repeat either Codex test script without new authorization. Never use a real project as a fixture or fall back to API billing. See docs/CODEX_INTEGRATION.md before changing provider behavior.
The owner explicitly authorized the V2 release at 2500270 and then the tested local Codex handoff link on main. Earlier V2 release gates below describe development history. Keep each verification report on docs/public-release until the next approved release. See PROGRESS.md for live checks and next steps. Do not redeploy for documentation or repeat the Codex probe.

Read docs/MASTER_PLAN.md, ARCHITECTURE, SECURITY, DESIGN_SYSTEM, ROADMAP and root PROGRESS before changes. The owner authorized sequential local development of all six phases on 2026-12-13, overriding the embedded initial phase stop. Never alter Me-Myself or deploy, purchase, transmit records or enable live services without separate approval. Use synthetic data only. Work on feature branches and preserve existing changes.
Use strict TypeScript, typed registry and narrow module imports. No credentials, personal data, telemetry, arbitrary proxies or raw HTML. Protect the whole private origin server-side. Run npm run verify and npm audit after changes. Update PROGRESS.md, docs/ROADMAP.md and CHANGELOG.md with actual evidence, blockers and next steps. Never report a mock as live.
Resume at the exact next action in PROGRESS.md. Maintain both plan copies, this file, the tracker and changelog. Commit stable checkpoints after verification. No approvals between development phases. Ask before destructive changes. Keep local commits until publishing is authorized.

- phase-1 checkpoint — Separated public and private builds, registry, responsive shell, settings, identity launcher, signed-token guard, documentation and test harness. Me-Myself HTTP 200 read-only. See PROGRESS.md for current next action.

- phase-2 checkpoint — Added MYR ledger and budgets, savings, manually entered payroll, subscription dates, agenda, goals, quick notes, fitness, Dexie and encrypted selective backup. See PROGRESS.md for current next action.

- phase-3 checkpoint — Implemented session-only spreadsheet mapping and review, local templates, bilingual report compilation, safe Markdown with backlinks, PDFs and flashcards. See PROGRESS.md for current next action.

- phase-4 checkpoint — Added timed worker utilities, synthetic HTTP tester, snippets, tracked project links and site checks, private careers and résumé drafts, reusable prompt templates. See PROGRESS.md for current next action.

- phase-5 checkpoint — Added year-based photo and document collections, timeline, local Story exports, travel, wardrobe, decision scores, offline PWA opt-in, workspace profiles, read-only calendar adapter and synthetic consent. See PROGRESS.md for current next action.

- phase-6 checkpoint — Added permission-scoped Companion, local date summaries and Wrapped, opt-in private search, ranked text excerpts and study prompts, manual market series, cost simulations and selective encrypted merge. See PROGRESS.md for current next action.
## Verification after the six phases
The local tags phase-1 through phase-6 identify the original checkpoints. Later commits refine all phases. Use the current tip for new work. Tests bind loopback ports 4272 and 4273 separately from the preview on 4172 and 4173. Chrome is the default and WILL_BROWSER=edge selects Edge. Run npm ci in a clean clone and npm run verify, then npm audit. Review the six unchecked items and the detailed module limitations. Do not mark provider tests as live from mocked clients. Keep .will files, test profiles and real account data out of Git. The hosted Worker is a fail-closed adapter without config. The public will-os Worker is live. No private Worker was deployed.
Clean-clone evidence is in PROGRESS.md. A Windows sandbox may prevent Edge process startup. Distinguish a launcher failure from a failing application assertion. Use a fresh profile for every test. See README for restoring the portable branch.
The public release be5bae4 was verified. The owner subsequently authorized hosting the existing dashboard behind sign-in on the same will-os Worker and improving the public site. This approval is limited to this release. All main pushes deploy automatically. Keep subsequent unapproved changes on branches.

## Owner sign-in and Cloudflare
Read docs/SANCTUARY.md before sign-in changes. Build with npm run build:public for the connected Worker. Only dist/public goes into static hosting. The script-free identity pages share an origin with the owner app, so keep public content static and free of executable code. Never upload dist/connected, dist/sanctuary or dist/production. The independent Access config is optional. Never open, log, copy or consume the real activation proof in tests. Keep .will-local and .wrangler out of Git. The local protected launcher and synthetic demo remain separate. Run npm run verify, npm audit and npm run check:cloudflare. Tests bind 4272, 4273, 4275 and 4286. tests/connected.spec.ts uses a throwaway key and nonpersistent local Durable Object. Never point it at production. Do not edit the pinned public key or delete the Durable Object to reset a password.

Cloudflare built main 9e3a7db successfully. The public routes and signed-out boundary passed live checks. Keep owner activation manual. Carry the report on docs/public-release forward at the next approved release.

The owner approved the tested sign-in repair on 13 Dec 2026. Preserve server/password.mjs compatibility with the original verifier. Keep the synthetic self-check distinct from owner credentials. Never use or print the real activation code in testing. Check the deployment and signed-out boundary before asking the owner to retry.

Sign-in fix 2213947 is live. Keep tests separate from owner activation. See docs/public-release for deployment results.

## V2 · feature/will-os-v2

Read the V2 extension at repository root in full. Use docs/ROADMAP.md stages V2.1–V2.8 and PROGRESS.md for resumption. Never push V2 to main or change production without new approval. Permission for a single real subscription test is confined to an empty disposable synthetic repository in read-only mode. Never submit work files, reuse account tokens, change auth configuration or activate API billing. Preserve the local owner profile. Run npm run verify, npm run check:cloudflare and npm audit. The latter Wrangler script only dry-runs both Workers.

V2.1 — Keep server/sessions.mjs synchronous in the Durable Object. Session polls never extend idle time. Preserve existing enrollment. See docs/SANCTUARY.md for V2 migration and recovery limits.

V2.2 — Public build remains script-free. Only reviewed lake art and the public-release screenshot enter the public asset list.

V2.3 — Avoid storing expense, payroll, journal or credential drafts. Explicit task and note recovery is scoped to this browser tab.

V2.4 — Maintain the typed additive snapshot schema in database/store.ts and validation.ts. Use integer sen. Recurring completion and note revisions must remain transactional. Spreadsheets stay in memory.

V2.5 — Global search is opt-in, respects masking and excludes Codex. Never cache protected pages for offline use.

V2.6 — The one approved synthetic test has run. Do not repeat, enable a runtime or send work to any provider without fresh explicit authorization. Level A is local manual only.

V2.7 — Do not send location, media, inventory, local papers or finance context to providers. Keep receipt, inventory and photo IDs together in encrypted transfers.

V2.8 — Start the dedicated synthetic preview with npm run preview:v2. Never expose these ports. The app entry loads src/Workspace.tsx after the server session check. Keep the public module boundary, the no-store policy and the private build without offline caching. Do not regenerate or overwrite the original activation or portable installation.
