# WILL OS · V3 continuity (legacy checklist 33/39)

## Gallery copies and the iPhone download

- The owner approved GitHub main and Cloudflare for the tested Gallery editing flow and optional shortcut. The Expo Go experiment stays separate. No production photos, credentials, account settings or paid services are needed.
- Implemented direct Creative Studio editing from an Archive or Gallery card and from the currently displayed full-screen photo. The editor starts at the original aspect ratio. Archive inserts a separate local photo with its date and tags. Gallery saves a confirmed new JPEG draft, retains the original and reconciles interrupted saves by receipt. Returning to the list focuses the new copy.
- Added a script-free download choice on /install alongside Safari installation. Parsed the generated plist independently, checked the full key list and icon bytes, and verified the camera QR resolves to the install page. The unsigned download is a removable full-screen web shortcut. No native binary is distributed.
- Targeted Chromium tests passed for rotation, pixel comparison, cancellation, public feed isolation, a stale revision and a dropped response. The first sandboxed Worker run showed temporary sign-in unavailability. The disposable Worker rerun passed. Mobile WebKit and standalone Edge completed a synthetic sign-in, Archive save, private draft, cancel and retry with simulated safe areas and enlarged text. Root and companion audits reported zero vulnerabilities. The optional Windows companion passed four action tests, Expo dependency validation and the SDK 58 iOS bundle export.
- Remaining checks include physical iPhone installation, iOS share sheet behavior and Expo Go on trusted Wi-Fi. No Apple signing or physical device was available.
- Checkpoints 7a59547 and c0a8da5 passed npm run verify with lint, type checking, 50 unit tests, security scans, all builds and 185 browser tests. Both Wrangler dry runs passed. The local HTTPS harness logged certificate warnings while the signed-in checks passed. Repeated the WebKit and standalone Edge checks including focus on the new copy. A fresh extraction of the separate Windows ZIP installed from its lockfile, passed the four companion tests and built the same iOS bundle offline.
- Next, push the reviewed fast-forward to main and verify Cloudflare's active commit, the public install page, the exact profile bytes and MIME type, and signed-out redirects and API denials. Record rollout results locally without triggering another deployment.

## Save and share on iPhone

The owner approved publishing the tested WILL OS release. The phone and full-screen editor now prepare a local file, show a preview and offer Share image when the browser supports sharing that file. Download file remains available. On iPhone, choose Save Image in the system share sheet. Normal desktop editing still downloads directly.

- Tested with disposable signed-in standalone Edge and mobile WebKit sessions. A simulated share sheet received only the edited PNG. Cancel, rotate, retry, byte-for-byte download comparison and a failed replacement file all passed without photo uploads. Browser tests also cover denial, dismissing the sheet, stale crops and missing sharing support.
- Mobile WebKit passed at widths from 320 to 956 px, with simulated insets, rotation and text up to 200%. The standalone test passed a 155 px simulated visual viewport, enlarged text and keyboard dismissal. Share, download and close were reachable. The popup accessibility scan passed.
- Release checks passed with 50 unit tests, 184 Chrome tests, 17 Edge checks, formatting, lint, type checks, security scans, all builds, both Wrangler dry runs and zero npm audit vulnerabilities.
- GitHub main bd352dc shipped through Cloudflare build d9755b98-bdab-427f-a450-2afe95a3aee5 and deployment b895a2f5-703b-49ee-9b2b-fb0411f3ec3d at 100% traffic. Signed-out Creative Studio and Gallery redirected to /login. The private script route and owner API returned 401. All four returned private, no-store. The manifest still starts /app in standalone mode. No live owner session or photos were accessed.
- Next, verify on a physical iPhone from the Home Screen. In landscape, crop a test photo, tap Export image, then Share image, then Save Image. Confirm the copy in Photos and compare the crop. Retry after canceling the system sheet and rotating. Native iOS behavior remains unverified.

## Creative Studio on iPhone

- The owner approved publishing the tested WILL OS editor. Changes cover per-photo drag and pinch, sliders, independent scrolling, rotation, visible export and retry. Originals stay local.
- The first full run exposed a skipped Fit tap after a synthetic fling. The touch helper now ends a drag at rest. All 181 tests passed on rerun. Further testing found an accidental crop change while swiping near a slider. The editor now separates the gesture areas and restores the prior edit on cancellation. The new regression test checks both crop and undo.
- Standalone Edge and mobile WebKit passed sign-in, crop, zoom, export, failed replacement and retry on a disposable local Worker. No photos were uploaded. Tests compared PNG pixels with the canvas, checked a 2160 × 3840 export, and matched repeat JPEG downloads byte for byte.
- Mobile WebKit passed rotation, simulated safe areas, enlarged text up to 200% and widths from 320 to 956 px. Edge touch input reached Quality and Export after scrolling at 667 × 375, 390 × 844 and 844 × 390. Accessibility scans reported no violations in the tested Ivory, Obsidian and Silver editor states.
- Rebuilding with the complete npm build restored the demo service worker. Final validation passed with 50 unit tests, 182 Chrome tests, 15 Edge checks, formatting, lint, type checking, security scans, all builds, both Cloudflare dry runs and zero npm audit vulnerabilities.
- GitHub main cae657b shipped through Cloudflare build 99a46b23-fbde-4f31-a16f-8bebd42dbd07. Deployment 340f3c02-ca07-457f-96e0-3327824c842f serves version 6375520b-1676-412a-817e-da8772ca81c0 at 100%. Signed-out Creative Studio and Gallery returned 303 to /login. The protected editor asset route and owner API returned 401. All four returned private, no-store. The live manifest still opens /app in standalone mode. No live owner session or photos were used.
- Next, check a physical iPhone in Home Screen mode. Choose two test photos, rotate with the notch on either side, pinch and pan the second photo, swipe over a slider to Quality in JPEG mode, then tap Export image and confirm the iOS save flow. Compare the file with the preview and try Download again. This hardware step remains unverified.

## Full-screen photo previews

Implemented a shared full-screen viewer for private Archive and Gallery previews, including the batch and recovery views. The owner approved publishing WILL OS after testing. Chromium touch input passed two-finger zoom, pan, double tap and filtered swipe checks. A standalone app window passed rotation, keyboard and inset checks. Mobile WebKit passed at 320, 390, 568, 667, 844 and 932 px widths. A disposable signed-in Worker with standalone Edge and mobile WebKit confirmed on-demand private photo loading, closing during a failed load, reopening and no changes to either gallery. The full verification passed with 48 unit tests, 177 Chrome tests, six additional Edge tests, formatting, lint, types, security, builds, both Cloudflare dry runs and zero npm audit vulnerabilities. The viewer accessibility scan passed. GitHub main dddc5f9 shipped through Cloudflare build 811e1ebd-2673-47b8-852b-41f819fea0aa and deployment 1fece119-83d5-463f-b09b-2839e5f8ade1 at 100% traffic. Signed-out Archive and Gallery returned 303 to /login and the owner API returned 401. All three returned private, no-store. The live manifest still opens /app in standalone mode. No production photos were accessed. Next, on a physical iPhone, launch from the Home Screen, open a photo in landscape, pinch, pan, double-tap to fit, swipe and close with the notch on either side.

## iPhone gallery and file uploads

Added a landscape Gallery layout and a shortcut from the selected image to the photo actions. Single-photo save, publish and discard use in-app confirmations. Batch actions wrap at phone widths and native upload controls keep a 44 px target. Owner approved this release after testing. A local protected Worker passed the synthetic file chooser, keep-editing and private-save scenarios in mobile WebKit and a Chromium standalone app with 155 px above the simulated keyboard. Archive PDF selection, backup cancellation and preview discard passed in both. An initial batch check stopped after 30 seconds while preparing photo six. The revised test checks progress per image and confirmed ten editable drafts. A 320 px screen at 150% text exposed a cramped message in the dialog. Scrolling the entire confirmation restored its readable text and tap targets through 200% in landscape. Verification passed with 48 unit and 173 browser tests. After refining the layout, rebuilding and adding rotation coverage, 12 focused Chrome tests and five Edge tests passed. Mobile WebKit and standalone Edge each saved a synthetic private draft with the public feed still empty. Formatting, lint, types, security, builds and both Cloudflare dry runs passed. npm audit found zero vulnerabilities. Physical iOS and the system Photos and Files sheets remain unverified. GitHub main f0d0463 shipped through Cloudflare build e6c4fec5-f2ae-4cc0-9a94-02b8069af763 and deployment b97474cd-23cb-4d9c-a499-677553c91e95 at 100% traffic. Signed-out Gallery returned 303 to /login, the owner API returned 401 and both responses had private, no-store. The manifest still starts at /app in standalone mode. No real uploads or owner account changes. Next, on a physical iPhone opened from the Home Screen, rotate with the Photos or Files sheet open, cancel and reopen, then check the confirmation and choose Keep editing with larger text.

## iPhone date, category and filter pickers

Added shared scrollable picker dialogs for record dates, categories, date and record filters, Quick Capture dates and gallery categories. The owner approved publishing after testing. Landscape WebKit selected the final filter and category options and February 29 in a 155 px simulated keyboard viewport. A protected Chromium app window passed the signed-out launch, local enrollment and final filter and calendar choices at a 150 px simulated keyboard height. The gallery test selected Food as the final category. Quick Capture retained its draft when the nested date picker closed, and Search retained its query after selecting the final record type. Verification passed with 48 unit tests, 173 Chrome browser tests, nine targeted Edge tests, lint, types, builds, security, both Cloudflare dry runs and a clean npm audit. GitHub main 0a2b07f shipped through Cloudflare build dcaf87b8-d939-430b-86f2-837d08b10829 and deployment 77b207e8-6d2b-4563-939e-4882e2c7b945 at 100% traffic. Live Home Screen manifest and signed-out Fitness and session checks passed. Next, verify the calendar and list icons and the native OS pickers on a physical iPhone.

## Open phone menus and dropdowns

Added scroll regions for open Navigation, Search and the searchable time zone list, with a whole-popup scrolling fallback at very short keyboard heights. The owner approved the rollout after testing. Verified all 27 expanded navigation targets at 320 px, last-result selection at 127 px visible height, the long time zone list in portrait and landscape, and nested popup focus return in English and Chinese. Mobile WebKit and the standalone Edge window passed. Full verification passed with 48 unit tests, 171 Chrome browser tests, seven focused Edge tests, lint, types, builds, security, both Cloudflare dry runs and a clean npm audit. GitHub main f8587bc shipped through Cloudflare build 60a7461f-6741-474c-b215-e12acb0b9084 and deployment 481653f4-0ea5-4578-98b3-36e8dc6e3006 at 100% traffic. Signed-out Settings, the session endpoint and the Home Screen manifest passed live checks. Next, verify scrolling, final-option taps and the native iOS picker on a physical iPhone.

## Phone buttons and dropdowns

Refined native picker spacing, form action wrapping and mobile submenu controls. AppDeploy reported no registered apps for this account, so the fixes are in the existing WILL OS repository. Mobile WebKit found no short or overflowing visible controls across 26 routes at 320, 390 and 430 px, at 844 × 390 in landscape and at 175% text on a 320 px screen. Narrow-screen screenshots confirmed picker padding and identified an off-center navigation chevron. The owner approved publishing after testing. Verified lint, types, security, builds, both Worker dry runs, 48 unit tests, 168 Chrome browser tests and 11 focused Edge tests against the final build. npm audit reported zero vulnerabilities. The Edge tests verified the centered chevron, 44 px tap targets, long native select values, enlarged text, landscape and keyboard flows. GitHub main f11171b shipped through Cloudflare build 274ade95-7173-4d27-ba29-1e07836eea1e and deployment 31a905d8-9cc9-4ce4-9869-3cbae2aa3cd5 at 100% traffic. Live signed-out checks passed for launch, Settings and the sync endpoint. Final mobile WebKit measured a centered chevron in a 44 × 44 px target. Next, check the native picker and menu taps on a physical iPhone.

## iPhone landscape and Home Screen

Added safe-area spacing around workspace pages and dialogs, kept the top toolbar available in short landscape layouts and tightened Quick Capture, Search and the menu. The owner approved publication after testing. Verified rotation with an unsaved draft, scroll access to Save and Cancel at 160 px, both simulated inset directions, and navigation and form controls in an actual Chromium app window. A protected Chromium app window passed first-time setup, manifest launch and Search dismissal with the reduced landscape viewport. Mobile WebKit passed landscape checks across all 26 signed-in routes with a disposable Worker. The complete suite passed 48 unit and 166 Chrome browser tests, and seven focused Edge tests passed. Lint, types, security, builds, both Cloudflare dry runs and npm audit passed. GitHub main 3bfdf39 shipped through Cloudflare build fa382ddf-2f65-4e8c-9dfa-488476566228 and deployment 271670bb-1cfe-466a-9b59-8a296227ea31 at 100% traffic. Live checks confirmed the Home Screen start URL, standalone manifest, protected sign-in redirect and compact script-free landscape form. Next, verify the native keyboard, safe areas and rotation from the Home Screen icon on a physical iPhone.

## iPhone keyboard and forms

Added keyboard-aware sizing and focus for application popups and inline editors. The owner approved the rollout after testing. Verified lint, types, security, builds, both Wrangler dry runs, 48 unit tests, 164 Chrome browser tests and 19 focused Edge tests. npm audit found zero vulnerabilities. Local mobile WebKit covered the protected sign-in flow, 26 owner routes and keyboard-height checks for Search, Quick Capture and password verification. The Chrome checks also covered gallery, recovery, report and menu popups. GitHub main 047e1d3 shipped through Cloudflare build e99b0d80-dae3-4428-8f29-d8baf0785ce4 and deployment df72891d-77b7-4c90-b836-d934e8ad9215 at 100% traffic. Live requests confirmed the compact script-free sign-in form, the Settings redirect and the sync endpoint's private 401 response. Next, confirm actual iPhone keyboard behavior in Safari and the Home Screen app.

## iPhone workspace layout

The phone workspace now uses divided application lists, simpler section boundaries, paired date fields where space permits and a persistent 44 px toolbar target. Settings prioritizes commonly used controls and opens the lost-device guide on demand or through its shortcut. Baseline and updated mobile WebKit checks covered all 26 registered owner routes at 320, 375, 390 and 430 px with expanded panels. The main Life directory changed from nine individually bordered app cards to a divided list. Settings release notes no longer open the whole historical log in one long block. The owner approved publishing after testing. Verification passed with 48 unit tests, 160 Chrome browser tests, 18 focused Edge tests on the final build, lint, types, security, builds and both Worker dry runs. npm audit reported zero vulnerabilities. Mobile WebKit covered 26 signed-in routes at four widths, with no horizontal document overflow or wrapped toolbar. The synthetic 320 px audit at 150% text size reported no overflows. GitHub main 55617a3 shipped via Cloudflare build cef31a30-0454-4050-8baf-915014b8c478 and deployment f5700191-698f-4ad3-9e4e-896c3a26f6a6 at 100% traffic. The install page returned 200, Settings redirected to login, and signed-out GET and HEAD requests to the sync endpoint returned 401 with private no-store. Next, the owner can reopen WILL OS and check the layout on their physical iPhone.

## Device sync and mobile navigation

Implemented pair-once encrypted device sync, conflict review and collapsible navigation. Responsive refinements include a simpler phone heading, wrapping labels and controls and a Settings shortcut. Verified lint, types, security, builds, 48 unit tests and 159 Chrome browser tests. The final build passed 10 focused Edge tests, both Cloudflare dry runs and npm audit with zero vulnerabilities. At 320px, a disposable WebKit session successfully paired, reloaded its saved key and disconnected. The connected test exercised two profiles, key rejection, ciphertext, stale writes, conflict review and deletion. Owner approved the release through GitHub main. GitHub main 9313806 shipped via Cloudflare build bfd74738-e215-4052-9ebf-6720493b9a25 and deployment b7df93ff-5007-44fc-9640-707929e5e0cd at 100% traffic. Signed-out GET and HEAD to the sync route returned 401 with private no-store. Settings redirects to login, and /install remains public. Next, the owner can pair the two devices in Settings and confirm a real cross-device edit. No production pairing or upload was used for verification.

## iPhone Home Screen · 24 December 2026

Built /install, hosted login and app metadata, three icon sizes and a sign-in link to setup. Verified the install page with WebKit at 320, 375, 390 and 430 px. Both Worker dry runs and npm audit passed. No change to sync or local storage. Lint, types, security, builds, 48 unit and 158 browser tests passed. Edge parsed the manifest and confirmed standalone fallback in an app window. Local test TLS warnings did not prevent authenticated synthetic flows from passing. GitHub main 3f280f8 shipped via Cloudflare build fb7c855b-5a5f-4cbe-af4f-f85d68edcb4c. Version fe231983-fad8-4f98-b020-2201666a885c received 100% traffic. Live WebKit verified matching assets, /app redirect to /login, session and gallery owner 401 and private no-store. Next, the owner can add /install from iPhone Safari and check launch from the Home Screen. Physical iOS testing remains open.

## V3.6 inner workspace live · 23 December 2026 UTC

Owner-approved GitHub main 4c41825283bdcd141dd1c04301b85bce65a297e9 shipped via Cloudflare build 75b19c69-ac81-4b27-ae1f-47dcd9824898. Version 0ffd9a2b-7e9c-4949-86e8-e10949e28218 matched deployment 656d5502-da31-4a51-879a-0d64d99ba0e0 at 100% traffic. The live homepage and stylesheet matched local artifacts. Phone navigation, gallery preview and dismissal, reduced motion and signed-out login passed. The app redirected to login, and session and gallery owner endpoints returned 401 with no-store. No live sign-in or personal records used.

**Exact next action** · Carry docs/v3.6-inner-release into the next development branch. Physical phone acceptance remains open. Check the Sanctuary drawer with large text and a phone keyboard using synthetic records.

## V3.6 inner workspace · 23 December 2026

Unified module headings, pins, parent links and Back to top. Added compact record search and date filters with clear and count feedback, Settings jumps, a Codex view grid, responsive controls and short motion-aware transitions. Tightened the four public inner directories and print previews. Preserved authentication, storage and record workflows.

Passed npm run verify including 48 unit tests and 156 Chrome tests. The final public styling received fresh lint, typecheck, builds and 12 focused Chrome checks, plus 33 Edge checks across the shell, private routes and public directories. All 26 routes fit at 320, 390, 768 and 1366 pixels. Six private routes passed a separate WebKit check. Both recovery rehearsals, dry runs, security and npm audit passed. Local workerd logged CertificateUnknown warnings in passing tests. Only synthetic private records were used. Physical phone acceptance remains open.

**Exact next action** · Push approved main, match the active Cloudflare version and verify public inner pages and signed-out responses.

## V3.6 mobile navigation live · 23 December 2026 UTC

Owner-approved GitHub main 73df0dc7344c8f52d58b2b1b8e0e90bdeb0cfeea shipped via Cloudflare build 32d4e45e-f1a9-48b2-9b09-73c49f749647. Version fd93dada-ad0a-4939-937f-9a46ab231f3d matched deployment b56f7ccf-4555-43d6-8642-1e8fd349e093 at 100% traffic. Live HTML and CSS matched the tested build. The phone launcher showed four complete cards at 390 × 844. Desktop and phone navigation and reduced motion passed. Login returned 200, /app redirected to login and session and owner gallery returned 401, all private and no-store. No sign-in or personal records used.

**Exact next action** · Carry docs/v3.6-mobile-release into the next development branch. Physical phone acceptance remains open. Check the Sanctuary drawer with large text and a phone keyboard using synthetic records.

## V3.6 mobile navigation · 23 December 2026

Compact Explore cards, larger public navigation targets, a bottom-aligned Sanctuary menu with independent scrolling and outside dismissal, and short incoming transitions with reduced motion support. Route focus and scroll now settle before paint. Edge flagged a search shortcut contrast issue during entry. Kept dialog text fully opaque, raised shortcut contrast and added a regression assertion.

Passed the final npm run verify including lint, types, 48 unit tests, security, builds and 153 Chrome tests. Also passed 35 Edge tests, extra access checks in three themes, V3.4 and V3.6 rehearsals, both dry runs and npm audit. WebKit exercised public cards, drawer, Life, search and capture after waiting for the route heading before the next tap. An initial URL-only wait raced the route change. Local Worker TLS warnings recurred without failures. Physical devices remain untested.

**Exact next action** · Push approved main to GitHub, verify the deployed Cloudflare version, public phone layout, reduced motion and signed-out access rules.

## V3.6 controls live · 23 December 2026 UTC

Owner-approved GitHub main 108c86824311f704d0fc02ee53cfd56e58091e24 shipped via Cloudflare build 10dc6660-1de4-4f6c-b9a6-0daf01c12490. Version c023f2fa-a539-4412-9178-be8c78ccb006 matched deployment 7c91ab64-a438-4983-ba64-f22cb45cff18 at 100% traffic. An early probe during rollout missed the new button. Once Cloudflare reported success, live HTML and CSS matched the local build, navigation and reduced motion passed, login returned 200, /app redirected to login and session and owner gallery returned 401 with private no-store headers. No live sign-in or account data used.

**Exact next action** · Carry docs/v3.6-actions-release into the next development branch. Physical phone acceptance remains open. Check search, capture and keyboard behavior on the owner’s phone with synthetic records.

## V3.6 controls · 23 December 2026

Improved the public action link, Sanctuary toolbar, pinned apps, unread counts, mobile navigation, grouped search, clear button and capture controls. Fixed the record filter closing the dialog. Ctrl or Command + Enter invokes normal validated capture submission. A first pass caught a shortcut label mismatch and a test racing the initial render. Both were fixed.

Passed lint, typecheck, 48 unit tests, security scan and checkpoints, builds, 151 Chrome tests, 33 focused Edge tests, V3.4 and V3.6 rehearsals, both Wrangler dry runs and npm audit with zero known vulnerabilities. Local Worker tests logged CertificateUnknown warnings but all completed. Only synthetic records used. Physical phone verification remains open.

**Exact next action** · Publish the approved update via GitHub main, match the Cloudflare version and verify signed-out HTTPS behavior.

## V3.6 navigation live · 23 December 2026 UTC

Approved main commit d121950f28f45aefb9b1fa3f8346a9e4559873b5 reached Cloudflare through build 7c5a6b6d-1323-408b-bdd5-1fe5e7be2cb0. Version 7b885165-a197-4354-806c-9053d933db98 matched deployment b0d759b0-725c-4653-be32-f1343dcba6ab at 100% traffic. At 05:53 UTC the public site and enrolled login returned 200. The app redirected to login with 303, and session and owner gallery returned 401. Login and protected responses were private and no-store. Live Chrome confirmed public navigation, reduced motion and signed-out entry without page errors. No live sign-in or private data changes.

**Exact next action** · Carry docs/v3.6-navigation-release into the next development branch. Verify keyboard and touch use on physical devices and complete the independent phone drill in docs/V36_SANCTUARY.md with synthetic files. These manual checks remain open.

## V3.6 navigation · 23 December 2026

Continued from docs/v3.6-ui-release. Added artwork, icons and short descriptions to Life, Work and Developer Lab. Quick access uses compact cards and respects hidden parents. A short incoming fade keeps the shell stable without retaining the previous screen. Dialog motion respects both reduction choices. Public highlights are script-free.

Initial checks found a link name mismatch, InvalidStateError when using cross-document transitions into login, card movement during public hover and a delayed native close event that could clear a reopened capture. Removed redundant card labels, switched to content-only opacity, scoped close cleanup to its session and added regression tests. The connected owner suite passed after the transition change. No real data, login or sync was used.

Final npm run verify passed lint, type checking, 48 unit tests, security, tracker checks, all builds and 149 Chrome checks. A separate 32-cycle keyboard check passed with motion enabled and reduced. An interrupted Edge run was restarted from scratch. All 31 focused Edge checks and the two rehearsal generators passed. Both Worker dry runs passed and npm audit reported zero known vulnerabilities. Local workerd still logged CertificateUnknown alerts. TLS settings are unchanged. Physical phone testing remains open.

**Exact next action** · Fast-forward main for the owner-approved UI release, verify Cloudflare version and signed-out routes.

## V3.6 UI release · 21 December 2026 UTC

GitHub main advanced from 0b1d3fa to [4449c12](https://github.com/ZWLIM11/will-os/commit/4449c12c2d228d6b36935ed43c388dd33f038c1a) with owner approval. Cloudflare build 2271ccda-d79d-4d7e-9cae-f65a8e376dc1 succeeded for this commit at 15:38 UTC. Deployment 040d94ed-9b40-44db-9879-f25859730c46 served version 419539e1-490d-4241-ae6e-f74913272ab7 at 100% traffic.

Five signed-out HTTPS checks passed. The homepage and enrolled login returned 200, /app redirected to /login with 303 and both session and owner gallery APIs returned 401. Login and protected routes were private and no-store. One early Chrome response showed old assets. Reload and a separate fresh browser both confirmed eight distinct illustrations, no scripts or horizontal overflow, a 4px hover lift and no movement with reduced motion. No production sign-in or changes to Me-Myself or gallery data.

**Exact next action** · Carry docs/v3.6-ui-release forward at the next development checkpoint. Check the shortcuts on a physical phone and follow the [independent phone drill](docs/V36_SANCTUARY.md#phone-drill) using only synthetic files. The three physical trials remain unattempted.

## V3.6 UI and hover · 21 December 2026 UTC

Continued from the V3.6 release record on feature/v3.6-ui. Gave the eight public launchers distinct etchings and directional feedback. Updated Today with a responsive mountain panorama, capture icons, aligned widget actions, active navigation and the correct footer version. Public routes and owner boundaries are unchanged. Me-Myself is outside this rollout.

The first 15 focused Chrome checks passed. Fixed tablet wrapping found in the visual review and added a regression for the Professional profile. Checked eight public page and palette combinations at 15 widths from 320 to 1920px. Initial full verification caught a duplicate Quick capture accessible name and a batch test that timed out at photo 3 of 10. Named the shortcut group Add a record. Wait for the gallery preparation message and verify all ten drafts are selected and enabled. Final npm run verify passed lint, type checking, 48 unit tests, the security and tracker checks, builds and 145 Chrome checks including gallery preparation and owner sessions. Both Worker dry runs passed and npm audit found zero known vulnerabilities. Local workerd again logged CertificateUnknown warnings. TLS settings are unchanged. All 20 focused Edge checks passed. Both V3.4 and V3.6 rehearsal generators passed. No physical phone acceptance or real owner sign-in. No new storage, sync or migration.

**Exact next action** · Fast-forward main for the owner-approved WILL OS release and check Cloudflare’s deployed version and signed-out routes.

## V3.6 release · 21 December 2026 UTC

Owner-approved GitHub main fast-forward from cadb6c9 to [0b1d3fa](https://github.com/ZWLIM11/will-os/commit/0b1d3faa5a0c97e0e5968fa67b7bb952125ad816). Cloudflare Workers Build d20f2304-d05e-43ba-9453-c486fa377448 succeeded for this exact commit at 11:09 UTC. The logged Worker version db5ac535-d975-4e72-bab6-ee8860529707 matched deployment 552827ea-87c3-49f7-b519-3cb2bf60d087 serving 100% of WILL OS traffic.

Five signed-out production checks passed at 11:09 UTC. Script-free homepage and enrolled password page returned 200. /app redirected to /login with 303. Session and owner gallery endpoints returned 401. The login and protected responses included private, no-store. No live login, account or record changes, or Me-Myself deployment.

**Exact next action** · Follow [the phone drill](docs/V36_SANCTUARY.md#phone-drill) with synthetic files on an independent device. All three physical trials remain unattempted. Carry forward this release record from docs/v3.6-release at the next development checkpoint.

## V3.6 D · Independent restore checks

From 9299430, added all-category synthetic export from the app, independent receiver process restart, duplicate write counts, attachment comparisons and a separate fresh local owner sign-in test. Initial Chrome checks passed. Added the optional offline V3.6 worksheet. No real files, accounts or external service changes.

Integrated npm run verify passed 48 unit tests and 141 Chrome checks, lint, type checking, security, tracker consistency and builds. The optional worksheet was validated separately after the integrated run. Corrected an axe contrast failure on the time input, then passed both Chrome loss tests including six synthetic recoveries, wrong proof, interruption, redaction and build exclusion. Final static checks passed, audit returned zero advisories and both Worker dry runs passed. Existing local CertificateUnknown warnings remain unexplained. TLS settings are unchanged. The sandbox closed Edge before 16 tests could launch. All 18 focused checks passed when the group was rerun outside the sandbox in disposable profiles. Both rehearsal generators passed. The final V3.6 HTML produced a local unverified report with blocked picker marked, no horizontal overflow at 320px and 200% text, and no network requests in an offline smoke test.

Milestones A 5352a8d → B ad5ebf6 → C 9299430 → D in this checkpoint are complete locally on feature/v3.6-sanctuary. No deployment, push, paid services, migration, real provider call or sync. The ordinary backup reader and format are unchanged.

**Exact next action** · Follow [the V3.6 phone drill](docs/V36_SANCTUARY.md#phone-drill). Prepare the standalone kit and separate synthetic practice files. Make the laptop unavailable, then attempt physical trial 1. All three physical trials remain unattempted. Independent account access, ordinary file retrieval on an actual phone, native controls, screen readers, human typing speed and battery use remain unverified. Preserve all original files. Keep production changes, automatic sync and any migration on hold pending approval.

## V3.6 C · Backup content comparison

From ad5ebf6, reproduced the obsolete verified message after a second tab added a note. Added counts and a fresh comparison action. Added a guard for writes between selection and encrypted export. Initial Chrome checks passed including peer edits, cancellation, denied storage, read-only preview and four-theme reflow.

Final lint, type checking, 48 unit tests, security, tracker, dependency audit (zero advisories), builds and both Worker dry runs passed. Initial 31 focused Chrome tests included the four theme layouts. Final 26 recovery checks passed after the copy and keyboard focus changes. Offline 320px checks with 200% root text showed no title exposure or horizontal clipping in the result across all four themes.

All 12 focused Edge tests and rehearsal:v34 passed.

**Exact next action** · Start D with the persistent receiver test. Physical trials are outstanding.

## V3.6 B · Draft decisions and local dates

From 5352a8d, reproduced the false discard and stale date with synthetic browser tests. Implemented explicit tab draft choices, guarded removal, date rollover and monthly filter behavior. Six new checks passed initially. Narrowed a test selector matching multiple phrases and added two more cases. Real touch and human timing are unmeasured.

Passed lint, types, 47 unit, security and tracker, builds, both Worker dry runs, dependency audit (zero advisories), 43 focused Chrome and 25 focused Edge tests and rehearsal:v34. An additional offline four-theme check at 320px and 200% root text had zero horizontal overflow in the close dialog and default focus on Keep editing.

**Exact next action** · Reproduce the stale backup result in C. D and hardware acceptance remain open.

## V3.6 A · Recurring task completion

Started feature/v3.6-sanctuary from 4577388 including the V3.5 rollout record. Reproduced a missing successor through Edit before changing code. All three completion paths now use the same transaction. Historical completed entries are untouched. See [V3.6](docs/V36_SANCTUARY.md).

Lint, types, 47 unit tests, security, tracker, builds, both Worker dry runs and dependency audit passed (zero advisories). Chrome passed 128 of 129 in the sandbox. The isolated Worker setup test passed on rerun outside it, with existing local CertificateUnknown warnings. No TLS settings changed. An additional Chinese linked-occurrence test passed in Chrome.

All 15 focused Edge cases and the offline rehearsal generator passed.

**Exact next action** · Begin B with synthetic draft retention and midnight tests. C and D remain queued. Physical phone trials remain 0/3 attempted. No production actions.

## V3.5 release · 21 December 2026 UTC

With owner approval, GitHub main fast-forwarded from 8980843 to [cadb6c9](https://github.com/ZWLIM11/will-os/commit/cadb6c9a60e6d29d73d07132b70c5ed0976becc3). Automatic Workers Build 02b4e7cb-4c57-43dd-b8c8-c883f1e6c169 succeeded. Its logged version a078a1fa-b28c-4c1a-aa62-03c5706f871c matched deployment 742dad43-4af2-4bb0-b16d-0cf2ca445fc7 serving 100% of WILL OS traffic at 06:16 UTC. Five signed-out GET checks passed. The script-free homepage and existing password page returned 200. /app redirected to /login with 303. /api/session and /api/gallery/owner returned 401. All four protected or login responses used private, no-store. No live sign-in or data operation. Me-Myself remained unchanged.

**Exact next action** · Run independent phone trial 1 from [the V3.5 worksheet](docs/V35_SANCTUARY.md) with synthetic materials. All three physical trials, independent account access, ordinary phone import, assistive technology and human timing checks remain open. Carry this documentation-only checkpoint forward without a second production build.

## V3.5 D · Local milestones complete, hardware acceptance open

Branch feature/v3.5-sanctuary started at e02d7f8 with the verified V3.4 release record. A d39d31b → B 9b3656e → C a7c473c → D in this checkpoint. No push or deployment. Revert D against a7c473c to roll back capture only. Keep data and copies. See [V3.5 procedures and timings](docs/V35_SANCTUARY.md).

Ran the 80-entry offline baseline. Four regressions first failed with covered Save, invalid exponent amounts reaching the storage path and incorrect focus after failed Task and Expense writes. Passed after fixes. A second inspection showed the action bar covering the field. Verified four viewport configurations after correcting scroll alignment. Added Chinese retry, duplicate submission, retained date and readback checks.

The extended 400-entry automated 3.4/3.5 comparison had no missing, duplicate or misclassified entries and no focus corrections. Maximum first median increase 0.8%. Best repeat gain 12.9%, below the 15% aspiration. No claim about human speed. Final npm run verify passed lint, typecheck, 47 unit, security, builds and 124 Chrome tests. npm audit found zero issues. Both Worker dry runs, 26 focused Edge and rehearsal:v34 passed. Local workerd still logged CertificateUnknown warnings. No TLS setting changed.

**Exact next action** · With an independently accessible physical phone, run trial 1 in docs/V35_SANCTUARY.md using the standalone synthetic kit, copy and separate proof with the laptop unavailable. All three are unattempted. Ordinary phone import, independent disposable account access, native assistive technology, real keyboard and human entry comparisons remain unverified. Investigate local TLS warnings separately. Keep migration, real sync, enrollment, provider changes, retirement of copies and production deployment on hold pending independent authorization.

## V3.5 C · Check this browser

From B 9b3656e, tested synthetic partial and complete transfers with different masking, language, time zone and backup intervals. Both initial tests showed missing selection guidance. Added the bilingual checklist with shared display and reminder controls. English and Chinese checks passed at 320px with enlarged root text, accessible names, scoped axe scans, Escape and unchanged preferences. Separate 390px checks across all four themes passed for Close and focus return.

The initial security scan flagged the variable name for a synthetic title. Removed the unnecessary variable without changing the scanner. Rerun passed lint, typecheck, 47 unit, security, builds, 118 Chrome, zero audit findings, both Worker dry runs, 20 focused Edge and rehearsal:v34. Local TLS warnings persist. Next compare the two prior capture releases offline, reproduce a failed save and test D before changing the capture UI. Phone and human timings remain open.

## V3.5 B · Interrupted actions

After A d39d31b, implemented read-only session checks and clearer gallery and Codex outcomes. The initial Node test client could not resolve the browser-only local hostname. Switched to independent browser clients on the same loopback service. Chrome and Edge each passed ten undelivered revokes, ten lost application replies after commit and ten unavailable refreshes. One approved revoke each, no refresh writes. Ten interrupted gallery reads and ten Codex reads per browser caused no extra publication, upload or execution. No real uploads or turns.

Passed lint, typecheck, security, builds, 47 unit, 116 Chrome, audit (zero), both dry runs, 14 focused Edge and rehearsal:v34. The existing local workerd TLS CertificateUnknown warnings persisted. No TLS changes. Rollback to d39d31b concerns code only. Next test a synthetic merge into a browser with different preferences, then add C guidance. Physical trials remain open.

## V3.5 A · Ordinary file recovery

Started with clean main 8980843 and carried forward the release-only record e02d7f8552d36d0a2a985be139e8f637fe71d4a6 as rollback point on feature/v3.5-sanctuary. Added a full UI export, source closure, empty receiver, zero preview writes, deliberate inclusion and re-opened comparison. All 36 categories declared, eight exact rows in seven kinds including the linked PNG. Existing partial, legacy, stale, interruption and quota protections retained. No reader change.

Initial test instrumentation incorrectly expected the passphrase field to remain mounted and missed cached database transactions. Switched to checking cleared or removed inputs and counting row mutations with a positive control. Sandboxed verify passed 112/113. The disposable Worker returned 503 before enrollment. Same isolated GET returned 200 outside the sandbox. Full local rerun passed lint, typecheck, 47 unit, security, builds and 113 Chrome. npm audit found zero issues. Both Wrangler dry runs, 17 Edge and rehearsal:v34 passed. Local workerd also emitted CertificateUnknown warnings. No certificate checks changed.

Next implement B using ten interruptions per case and service. Physical trials 0/3, real keyboard, independent file access and disposable account recovery remain open. See [V3.5 worksheet](docs/V35_SANCTUARY.md).

## V3.4 release · 20 December 2026 UTC

With owner approval, GitHub main fast-forwarded from de7b17a to [8980843](https://github.com/ZWLIM11/will-os/commit/8980843e6edb795888f68e394be86d90fff12cf6). Workers Builds reported success for this commit. Deployment 0fd4dd75-fd00-414b-aa5b-6a77d0253034 received 100% of WILL OS traffic at 17:16 UTC. Five signed-out GET checks passed. The script-free homepage and existing password login returned 200, /app redirected to /login with 303, and both /api/session and /api/gallery/owner returned 401. No production sign-in or private data action. Me-Myself was unchanged.

Next run the first independent synthetic phone recovery trial in [the V3.4 worksheet](docs/V34_RECOVERY.md). Physical recovery, native accessibility and human entry timings remain unverified. Hold live migration, sync, enrollment and plaintext retirement.

## V3.4 D · Protected draft experiment and recovery decision

Completed A 153c011 → B 604001a → C 75e50e7 → D locally. Isolated draft test passed in Chrome and Edge. The first complete D run passed 111/112. A simulated owner revoke failed with an unconfirmed dialog. The cause was not visible in the first run. Added explicit refresh and response status checks, plus interruption coverage. The combined-site test also passed separately.

The final run passed 112 Chrome tests, 15 focused Edge tests, 47 unit tests, lint, types, secret and sink scan, mirrored plans, legacy checkpoint, app builds, both Wrangler dry runs and the V3.4 practice generator. No live calls. Workerd logged CertificateUnknown warnings.

A first benchmark guard used a link already present in V3.3. Corrected it to verify both capture implementations. The 80-entry automated comparison found no lost or duplicated entries, no wrong types and zero corrective focus actions across 32 V3.4 repeats versus 32 on V3.3. Repeat medians fell 18–29% in this run. See docs/V34_RECOVERY.md for measurements and the slower earlier reopen-only test.

**Exact next action** · When an independent phone is available, run the first offline synthetic trial using npm run rehearsal:v34 and the sheet in docs/V34_RECOVERY.md. Record native picker, retrieval and recovery evidence. All three physical trials and human entry measurements remain unattempted. Account access is separate. Hold deployment, real vault migration, enrollment, sync and retirement of old copies. No production changes or new paid services.

## V3.4 C · Transfers and uncertain outcomes

After B (604001a), switched file-only merges to explicit inclusion. Verified that switching modes retains exclusions, field choices and linked-record safeguards. Rechecked deletion evidence inside the write transaction. Added catalogue and companion guidance after reload, individual private previews after a dropped upload and manual restaging with fresh IDs. Passed lint, types, security and checkpoint scans, 47 unit tests, builds, both dry runs, 24 focused Chrome tests and an overlapping 18-test rerun expanded to ten synthetic dropped-response/reload trials per service. No automatic repeat writes or starts. Local workerd emitted CertificateUnknown warnings. No real gallery, companion, prompts or account used. Durable receipt retention is deferred. Next run the isolated D experiment and record the recovery decision.

## V3.4 B · Repeat capture and deliberate reports

After A (153c011), fixed lost focus after a save and the converted task/note draft returning on reload. Preserved unsuccessful edits and report selections. Passed lint, types, 46 unit tests, security scan, legacy checkpoint, builds, both dry runs, 35 focused Chrome tests and 14 Edge checks including ten forced report closures per browser. Standalone Chrome timing repeated 40 synthetic entries with no duplicates and all under 30 s. Median ms before → after for 1440 Task 71 → 100, Expense 92.5 → 139 and 390 Task 96.5 → 118.5, Expense 129.5 → 160. Actions stayed 2 and 3 respectively. This reopen-each-time run was slower. It does not isolate machine load, measure repeated typing or establish the human target. Human worksheet, physical keyboard and screen reader pending. Next implement C transfer decisions and unknown outcomes with mock services.

## V3.4 A · Device loss and deletion safety

Local branch feature/v3.4-recovery extends e990fc9. Reproduced all three stale-delete cases before the fix. The unchanged and cancelled controls passed. Added transactional checks, a bilingual recovery guide, expanded file review and offline capability diagnostics. Passed 46 unit tests, 101 Chrome checks, 10 focused Edge checks (including an additional delayed populated-phone read), lint, TypeScript, secret and sink scan, legacy checkpoint, production builds, both Wrangler dry runs and generation of the standalone practice kit. Six receiving Chrome profiles restored 1,002 items apiece from separate synthetic inputs after source closure. Workerd emitted CertificateUnknown warnings during local tests. No live service was tested. Next implement B repeat capture and report recovery. No physical device available. Production unchanged.

## V3.3 release · 20 December 2026 UTC

The owner authorized merging V3.3 and deploying the existing WILL OS site. GitHub main fast-forwarded from 8ec1910 to [de7b17a](https://github.com/ZWLIM11/will-os/commit/de7b17a72733e90d9ca093bdf22d1807ad5821a0). Workers Builds reported success for that exact commit. Cloudflare routed 100% of traffic to version 856284cc-722a-47da-a902-25b7fd7bc809 at 10:36 UTC. Five signed-out checks passed. The script-free homepage and existing password form returned 200, /app redirected to /login with 303, and /api/session and /api/gallery/owner returned 401. No production sign-in, private records, uploads, account changes, migration or Me-Myself deployment.

Next use the [physical recovery checklist](docs/V33_RECOVERY.md#reproduce-in-isolation) in a disposable phone profile with synthetic files only. Log any local HTML restrictions. Native accessibility, independent file custody and physical recovery remain unverified. Keep migration on hold.

## V3.3 · Sanctuary branch review · 20 December 2026

**Scope** — The owner requested a GitHub push to preserve the work. Keep [feature/v3.3-sanctuary](https://github.com/ZWLIM11/will-os/tree/feature/v3.3-sanctuary) separate from main. Publication to this branch carries no approval for production, migration, enrollment or paid services.

**Completed** — B 35b14f4, C 5c7b53f, D 6c3f748 and Command Center follow-up eb43945. Five new regression tests reproduced a partial save after an optional audit failure and unsafe Undo after new references. Codex now writes the item and its optional audit together. Capture and recurrence Undo check references in the write transaction. An additional positive test confirms an unreferenced next task can still be undone.

**Verified** — All five original reproductions passed after repair. Final verification passed lint, strict types, 46 unit checks, source and checkpoint checks, all builds, 92/92 Chrome tests, both Cloudflare dry runs, 31/31 focused Edge tests and standalone kit generation. Local workerd reported CertificateUnknown TLS errors. The local assertions passed. This does not verify live TLS. The dedicated Chrome and Edge rehearsal results are [recorded separately](docs/V33_RECOVERY.md).

**Open** — Physical phone, human capture timing, native keyboard and screen reader, independent access to both practice files, measured peak resource needs and account recovery without the laptop. Task capture retained two actions with no measured median improvement. No personal data, live service use, enrollment, automatic sync or plaintext migration.

**Exact next action** — With a disposable phone profile, check whether the offline HTML opens locally. Record blocked if unsupported. Otherwise use the [three-trial checklist](docs/V33_RECOVERY.md#reproduce-in-isolation) and test separate custody with the laptop unavailable. Keep migration on hold. Do not publish the kit. Review [the branch changes](docs/V33_REVIEW.md) before any separate release decision.

## V3.3 · Command Center follow-up after D

D committed locally at 6c3f748. Guarded unsaved plans and added focus recovery, duplicate-save prevention, per-tab mode isolation and explicit preference errors. Chrome passed 12 focused editor tests. Edge passed 20 focused recovery and editor tests including missing status across navigation. Final gate passed lint, strict types, 46 unit tests, source checks, all builds, 86/86 Chrome tests, two dry runs and kit generation. Local Worker TLS diagnostics persisted. Next reproduce whether failed optional audit writes leave duplicate plans on retry and whether Undo can remove recently linked entries. No real companion request or migration.

## V3.3 D · independent recovery

C committed at 5c7b53f. The latest [offline drill](docs/V33_RECOVERY.md) passed 5/5 in Chrome and 5/5 in Edge with 12 fresh-profile recoveries. Covered foreground interruption, wrong proof, file errors, rollback, isolation and cleanup. First combined run passed 83/84. The simulated lost Codex reply sometimes restored fetch after the missing-status stub was installed. Waited for Outcome unknown before installing it. Four consecutive offline repeats passed. Rerun passed lint, strict types, 46 unit tests, source scan, all builds, 84/84 Chrome tests, both Cloudflare dry runs and standalone kit generation. Local workerd logged six CertificateUnknown TLS diagnostics. The local assertions passed. No live connectivity was validated. Verified all 128 internal links and the standalone phone comparison at 320, 390 and 1440 px. Next guard unsaved planning edits when switching project, mode or tab. Physical phone, native accessibility, independent file access and real enrollment remain open. Hold migration.

## V3.3 C · local verification

B committed at 35b14f4. Implemented field choices and incoming-only review, thumbnail checks, a planning override and a status-only turn lookup. Initial C gate passed 46 unit and 29 browser tests plus both dry runs. Extended gate passed lint, strict types, 46 unit tests, security, builds, 31 browser checks and two dry runs. A separate browser test confirmed the explicit planning override stays local. Includes active, expired and disabled deletion history, stale and repeated merge, simulated lost receipts, same-ID retry and missing Codex status without another run. Next carry out D’s independent synthetic loss exercise and record a go/hold recommendation. No real data, uploads, model turns or publication.

## V3.3 Sanctuary · local continuation B → C → D

Owner extended local scope beyond A. Branch feature/v3.3-sanctuary at 61188f5 before B. Recorded a synthetic signed-in baseline and implemented capture, record and report guards and an optional navigation preview. B local checks passed. Lint, typecheck, 46 unit checks, security, builds, both dry runs and overlapping focused suites of 28, 24 and 14 browser tests passed. Fixed an ambiguous test dismissal and the wrapping navigation preview, then repeated the Back and menu checks twice (4/4). All 80 paired synthetic captures saved exactly once. See docs/V33_REVIEW.md for timing limits. Expense dropped one action. Task timing did not improve. Phone hardware remains unverified. Next implement C reviewed transfers and status-first retries. No real accounts, push, release or migration.

## V3.3 Sanctuary · milestone A · verified locally

Branch feature/v3.3-sanctuary continues 8108b4c and includes the V3.2 release record. Commit 0ac767d grouped previous plans and added the new brief and documentation index. Overview, recovery actions, snapshot comparisons, stale-result handling, device guidance and rollback notes implemented. No production, personal data, paid provider, schema, public site or Me-Myself changes.

V3.2 code passed the 3 targeted baseline checks. Captured synthetic before/after Overview and Recovery at 390 and 1440. Initial targeted runs passed 27 and 9 checks. First full browser run passed 65/66. The offline lock test had an ambiguous locator after the new status messages appeared. Scoped it to the lock message and asserted the export field disappears and sign-in returns. Added quota and replacement-baseline coverage. Full rerun passed lint, type checking, 46 unit tests, security scan, builds and all 68 Chrome browser tests. Both Cloudflare dry runs passed. Local workerd printed CertificateUnknown diagnostics during synthetic HTTPS testing. The local owner flow passed. No remote checks.

Checkpoint dea861d passed 21 Edge tests. The offline review loaded eight screenshots and the keyboard check passed 20 successive capture cycles. The expanded Chrome suite passed 72/73, including keyboard and theme checks. A synthetic offline exercise hung after sending a message on a closed BroadcastChannel during cleanup. Fixed the test-only lifetime and added a failed-acknowledgement regression. Saved the fixture fix at cdba9b3.

Final validation on feature/v3.3-sanctuary passed. Three repeats of tests/vault.spec.ts passed 9/9. npm run verify passed lint, strict TypeScript, 46 unit tests, secret and unsafe sink scanning, the legacy tracker consistency check, all builds and 74 Chrome tests. npm run check:cloudflare exited successfully for both dry runs. No tests skipped. The Vite dependency directive warnings, local workerd certificate diagnostics and Wrangler CLI notice did not block validation. No TLS settings or deployment tools were changed.

The new automated accessibility matrix passed 96 combinations of screen, theme, viewport and font size, including 16 axe checks. The documentation check resolved 115 relative links. The standalone local comparison is in ../V33-evidence/Sanctuary-review.html outside Git. The [review checklist](docs/V33_REVIEW.md) explains how to reproduce the synthetic layouts and roll back. No personal restore was attempted.

**Next action** — Review the 390 and 1440 px screenshot pairs with the owner. When device access is authorized, use the isolated physical phone and Windows laptop checklist in [Recovery](docs/RECOVERY.md#v33-local-verification). Record native picker, keyboard, screen reader and offline findings. Keep the personal restore, B–D, account changes, push, merge and deployment separate until requested. No outstanding local A test failures.

## V3.2 release · 19 December 2026 UTC

The owner approved this release. GitHub main advanced from 69af6c6 to 8ec19107b4227bd43d2696ce431c2db9d45dca0f. Workers Builds reported success for that commit. Cloudflare served version 163691ed-6272-48f5-8c1d-c6da9521935c at 100% of traffic. Signed-out smoke checks passed on 19 December 2026 UTC. The script-free homepage and password login returned 200, /app redirected to /login with 303, and /api/session and /api/gallery/owner returned 401. No production sign-in, uploads or data migration performed. Me-Myself unchanged. Next run the offline physical-device checklist in docs/V32_READINESS.md. Actual phone validation, fallback and native accessibility remain open.

## V3.2-E · Recovery rehearsal and release decision (local)

Feature branch feature/v3.2. A 81ab4a2, B a6e59b1, C 522d4ee, D 8748cd6. E adds device-loss guidance, improved small-screen dialog handling, large-text keyboard and accessibility checks, a test-only offline device check and the readiness decision in docs/V32_READINESS.md. Existing production and Me-Myself untouched.

Validation passed lint, typecheck, secret and unsafe sink checks, 46 unit tests, all builds, both Cloudflare dry runs and npm audit with zero reported vulnerabilities. After correcting ambiguous transfer help, npm run verify passed 55 Chrome tests. Edge passed 12 targeted tests. The additional attachment masking, suppressed download and snooze test passed in both browsers, totaling 56 Chrome and 13 Edge. Test-only benchmark identifiers absent from dist. No live model, account or upload used.

Hold live migration and sync. Physical phone, native screen reader, on-screen keyboard, battery, process memory, free space, real fallback and device loss remain unverified. Roll back E by reverting its UI and test tools. No data migration. Exact next action — run npm run rehearsal:v32 and open test-results/WILL_OS_V32_DEVICE_CHECK.html locally in disposable profiles on the actual phone and laptop, record three runs per device following docs/V32_READINESS.md. No production push authorized.


## V3.2-D · Gallery recovery and Codex devices (local)

Passed lint, types, 46 unit tests, security, all builds, two Worker dry runs, 3 connected and 3 Codex Chrome tests. Corrected dropped-response simulation to use browser resolution of codex.localhost. npm audit found zero vulnerabilities. No live provider or uploads. Roll back the UI independently, retain receipt support. Next run E in synthetic profiles and record physical-device limits.


## V3.2-C · Reviewed transfers (local)

Passed 17 Chrome tests and, after erase cleanup, lint, types, 45 unit tests, security, all builds, both dry runs and 5 recovery browser tests. History is best effort across concurrent writes or a crash. No schema migration. Disable in Settings to clear markers. Next implement D gallery receipts and Codex diagnostics.


## V3.2-B · Matched backup evidence (local)

Passed lint, types, 44 unit tests, security, all builds, both Worker dry runs and 16 Chrome tests after correcting the verification clock and ambiguous legacy label. No browser can confirm a cancelled or later deleted file exists. Roll back B independently and ignore optional preferences. Next implement C in Transfer and Overview.


## V3.2-A · Report draft protection (local)

Guarded period, date, saved-report, weekly review and clear actions. Browser unload warning is best effort. No plaintext autosave. Lint, types, 43 unit tests, security, builds, both dry runs and eight regression checks passed. First draft tests had ambiguous button matches. Both passed after using role locators, including quota failure. Rollback by reverting the journal UI. Next action — B, match backup status to file verification.


## V3.1 release · 15 December 2026

Released 69af6c60f50cb1a73e471ff2a1bd019f0f93a9be after a fast-forward from ccb0e44. Remote main matched. Cloudflare build 040bc798-2e40-4823-960a-db496a4c608f succeeded at 10:35 MYT. Worker version 5e8751d3-6735-4845-b166-db87735409e6 received 100% of traffic. After release 28 public responses matched, including script-free HTML. Login returned 200. Workspace, Codex and gallery manager redirected to login. Session, private asset, owner gallery and thumbnail returned 401. The public gallery feed and missing image checks passed. No signed-in production activity, account or provider configuration, data migration or Me-Myself deployment. Local browser data remains unencrypted. Next action — perform the remaining physical device and screen reader checks using synthetic profiles in docs/V3_ACCEPTANCE.md. Keep identity and sync gates in docs/V31_TRUST.md.


## V3.1-D · browser vault rehearsal · 15 December 2026

Completed the browser rehearsal after d8c1d46. Test-only files vaultModel.ts, vaultBrowser.ts, vault.spec.ts and vault.test.ts exercise Web Crypto and isolated IndexedDB transactions. Actual Chrome with disposable profiles passed interrupted rotation, an old-key rejection after rotation, lock racing an unlock, explicit peer lock, simulated five-minute timer, separate offline recovery and duplicate import rejection. No application storage or build code changed in D. Lint, types, 43 unit tests, security and seven targeted Chrome tests passed. The preceding app build passed 46 browser tests and two Worker dry runs. No live account or network provider was used. Prior tested V3.0 checkpoint is 1e22cea. For rollback, keep verified backup readers and revert code independently of user records.

Remaining gates — physical Windows and phone acceptance, assistive technology, non-Chromium browser, phone storage and memory limits, real factor and recovery policy, approved data migration, real Google project and grant review, production approval and later sync architecture. Existing browser data remains unencrypted at rest. Exact next action — follow docs/V3_ACCEPTANCE.md with a disposable device profile and synthetic data. Before any rollout obtain explicit scope for the target environment. Do not trigger a production build by pushing main. There is no approval for account changes or in-place migration.


## V3.1-C · local Calendar preparation

After fbeafc6, added a selected, tab-only, clearly simulated Calendar feed for Overview and a disconnected narrow-scope adapter. Tested event validation, pagination, filtering, deduplication, late revocation, scope mismatch, denial, throttled responses and synthetic state and PKCE binding. No credentials, real grants or Google requests. Full npm run verify passed 43 unit tests and 46 browser tests plus lint, types, security and builds. Both Cloudflare dry runs passed. npm audit found zero vulnerabilities. Local Workerd TLS diagnostics did not affect assertions. After annual wording corrections, reran both builds and dry runs, lint, type check, security, 43 unit tests and six browser checks. Roll back through earlier application build. No schema migration. Next action — validate prototype encryption across synthetic browser profiles, including locking and interrupted storage writes.


## V3.1-B · weekly and annual review

After 51fc5bf, added opt-in weekly sources, shared calendar weeks, monthly drill-down and scope controls for Wrapped. In-app notifications use configurable lookahead, separate warranty and renewal switches, sorted dates, a backup interval and snooze to local midnight. No record migration. Lint, type checking, 40 unit tests, security, builds and Worker packaging passed. An earlier selector collision exposed duplicated controls inside collapsed Weekly Review. Defer the list until opened. Rebuilt and passed all 12 targeted browser checks including phone width, midnight, saved reports and accessibility. Next action — prepare a read-only primary Calendar adapter and event selection under simulation only.


## V3.1-A · isolated trust research

Local branch feature/v3-continuity after V3.0 1e22cea. Reviewed the shared origin and kept the public script policy unchanged. Added simulations for recent verification, one-use recovery, throttling and session revocation plus a Web Crypto prototype for sealed records and preferences, second reader, interruptions, key rotation, stale unlock and tamper. Fixed the synthetic note fixture to include a body. Lint, type check, 39 tests, security and six Chrome recovery and private access tests passed. No identity, schema or deployment changes. Real device testing and approved mechanisms remain pending. Next action — add Weekly Review, annual coverage and reminders.


## V3.0-C · locally tested · 14 December 2026

Branch feature/v3-continuity. Baseline 1f0484b, A 68d891b, B 1f7b348. C checkpoint is the commit introducing this entry. See docs/ROADMAP_V3.md for scope and docs/RECOVERY.md for recovery and rollback.

- C1 locally tested. Gallery, PhotoBatch, PhotoRecovery, photoBackup and PhotoLibrary support ten-item queues, draft-only recovery and transactional publication review. Existing SQLite schema retained. Owner-only operation receipts are capped at 200. Tested 10 and 11 inputs, mixed failures, a dropped response, checking the catalogue, rejected consent, private draft visibility, encrypted round trip, truncation, collisions and private recovery with new IDs. No live uploads. Gallery exports are processed copies only.
- C2 locally tested. CodexRun, pcClient, CodexRoom, runtime and bridge show connection, review, usage and incomplete states. Synthetic tests cover permissions, protocol mismatch, byte limits, exact request comparison, simulated follow-up, stop and no automatic retry. No real provider requests or Windows installation. B follow-up fixed initial title focus. Two actions outside typing verified at 360 px and with keyboard.
- C3 locally tested. Earlier runs found an ambiguous text selector and a Chrome exception when an optional Web Crypto parameter was explicitly undefined. Reproduced and fixed both. Final npm run verify passed lint, type checking, 35 unit tests, repository security checks, builds and 43 browser tests. Both Wrangler dry runs passed. Bundled companion syntax passed. Local Workerd TLS warnings did not prevent test assertions. Dependency audit found zero vulnerabilities during V3, no dependency changes. Shared design check, Me-Myself checks and cross-site navigation with simulated photos passed. No Me-Myself source change. No push or deployment.
- Remaining. Physical phone, screen reader, non-Chromium browser, real storage exhaustion, owner workflow acceptance, real Codex and live gallery use are unverified. No live provider or deployment approval for V3. No assumptions about V3.1 devices, budget, authentication or sync.
- Exact next action. Review docs/V3_ACCEPTANCE.md step 1 in a disposable profile, then arrange the physical device and assistive technology checks. Obtain separate owner approval before live testing, installing a companion or deploying. Roll back code to the prior verified build independently of data. Retain the V3 reader and verified backups.


## V3.0-B · daily workspace

Completed daily journal preview, exclusion controls, independent saved reports, local completion dates, recurring undo, shared completion calculations and stale edit checks. First verify passed 41 browser tests and exposed two ambiguous selectors. Switched to a named textbox and separate monthly and daily assertions. Reran lint, typecheck, 32 unit tests, security, production and private builds, both packaging checks and 13 targeted browser tests including route accessibility, keyboard and emulated touch. All passed. No owner records touched. Next action — C, add bounded draft intake and explicit publication review, then Codex diagnostics.


## V3.0-A · local recovery

Implemented local recovery and the Overview backup reminder. Legacy files are merge only. Verified re-import of a checkpoint, preservation of unrelated records, conflicts, wrong passphrases, stale edits, simulated quota failure, transaction abort and full replacement with synthetic records. No database migration required. PhotoLibrary recovery remains a separate design. Reviewed session issuance, replay controls, rotation, throttling, same-origin writes and private assets. No auth change needed. npm run verify passed 31 unit and 41 browser tests including local Workerd and route accessibility. First run had stale raw IndexedDB fixtures and a delayed edit focus race. Reloaded fixtures and fixed focus timing. Local TLS warnings during Workerd startup did not prevent assertions. After optional link warnings, reran lint, typecheck, tests, security, builds, both Cloudflare dry runs and four recovery tests successfully. npm audit found zero vulnerabilities. No deployment. Physical devices, actual disk exhaustion and assistive technology remain unverified. Next action — B, add opt-in daily journal snapshots and shared calculations.


## V3 baseline · 14 December 2026

Based on 78e7e67 with application ccb0e44. Verified Me-Myself main 2ef0ea2 and release documentation 011e462 supersede the supplied brief. Reproduced the V2 selective-export replacement defect in an isolated Chrome profile. Seeded one synthetic note and one finance row, excluded note, exported and confirmed restore. Note count dropped from one to zero. Finance remained one. No user data accessed. Next action — implement verified preview and transactional merge, then test recovery before starting B.


## Gallery live · 14 December 2026

GitHub main and Cloudflare production succeeded for WILL OS ccb0e44 and Me-Myself 29c2ee0. Matched 28 WILL OS responses and 27 portfolio responses. The signed-out manager redirects to login, owner endpoints and private thumbnails returned 401, and a missing public image returned 404. The live public feed returned JSON with no-store and the expected portfolio origin. Chrome at 390 and 1440 px loaded Photography through the public feed without private calls. All four themes and cross-site navigation passed at 390, 820 and 1440 px.

No production credentials, photo uploads, public fixtures or paid services used. Signed-in writes were tested only in disposable local Workerd. Physical phones and other engines remain unverified. No deployment blocker.

Next action — on the first owner-selected upload, review the preview and public fields inside Archive → Gallery Manager. Save a private draft or explicitly confirm publication. Do not upload, publish or delete an owner photo on the owner’s behalf without authorization.


## Me-Myself gallery · 14 December 2026 · feature/gallery-manager

Added the hosted owner editor under Archive, isolated SQLite storage and a read-only public feed. See docs/GALLERY.md. Kept owner credentials, the private archive and hosted gallery separate. Me-Myself handles albums and viewing on its own site. The owner approved deployment of both tested changes without paid services or production test uploads.

Chrome exposed a browser-added JPEG application segment on the first synthetic draft. The browser now removes application segments before upload and the Worker checks the encoded files. Verified file and archive selection, bad file handling, private previews, draft persistence, cancelled publication, publication, editing, replacement with old URL retirement, ordering, unpublish, delete, stale revision rejection, access controls, accessibility and 360 px width. Reviewed desktop and phone screenshots. The focused rerun and both full suites passed after the fix. Final npm run verify passed lint, TypeScript, 30 unit tests, security, all builds and 37 Chrome tests. Both Wrangler dry runs passed at 371.83 and 365.13 KiB gzip. Generated binding types outside the checkout. No npm vulnerabilities. Design mirrors match. Known local TLS warnings did not affect results.

Next action — fast-forward main, push WILL OS, verify Cloudflare and anonymous read boundaries, then release Me-Myself and check real browser integration. No signed-in production writes, physical devices or non-Chrome engines tested. Existing unrelated gates remain open.


## Live interface review · 14 December 2026

GitHub main and successful Cloudflare production builds confirmed Me-Myself 2fbf21b and WILL OS fa9f9b0. Verified 25 portfolio and 28 platform responses against local artifacts. All four themes survived navigation between sites at 390, 820 and 1440 px. The public platform remains script-free. Signed-out requests to the workspace and Command Center redirect to sign-in. The session endpoint and protected assets returned 401 and the direct Codex API path returned 404. No owner credentials used.

With motion enabled, the live homepage passed checks at 390 × 844, 701 × 700, 1707 × 793 and 2556 × 1189. Both homepage links opened the right chapter on desktop and mobile. At the scaled size in the report, the gap above TAR UMT is about 99 px. No deployment blockers.

Next action — check the homepage, room menu and both links on a physical phone in Safari or Android Chrome. Remaining checks and missing gallery sources are documented below. Keep the next production change subject to owner approval.


## Interface review · 14 December 2026 · feature/interface-review

Adjusted navigation and descriptions on all public pages. Clarified workspace reminders, summaries, data handling, connection status and empty states. Consolidated Settings themes with migration for saved Dark and Light values. No sign-in, data schema, companion or Cloudflare binding changes. The Me-Myself tracker covers homepage geometry, copy, landmarks and rooms.

The first fitness test expected the old duration wording. A second check found that the summary ran directly into session text in the DOM. Gave the summary its own paragraph, distinguished missing values and asserted exact count and duration. Final npm run verify passed lint, types, 30 unit tests, security, builds and all 37 Chrome tests. Local disposable Worker TLS warnings did not affect results. Both Cloudflare dry runs passed at 364.84 and 360.70 KiB gzip. npm audit reported zero vulnerabilities and both design mirrors match.

Checked 16 Me-Myself pages, five platform pages and 25 synthetic workspace routes at six window sizes each. No horizontal overflow or browser exceptions detected. No real account, Codex turn, other engine or physical device tested. Existing phase gates remain open.

Next action — fast-forward both main branches, push, verify production commit IDs and check live assets, theme navigation, homepage geometry and signed-out boundaries. Owner approved this release.


## Ecosystem design v1 · 14 December 2026 · feature/will-ecosystem

Based on 7c2bed7 and Me-Myself bb57667. Reviewed both navigation models, palettes, assets, animation and room routing, project generation and Cloudflare boundaries. Delivered shared styles and link contracts, accessible app and theme switchers, static themed pages, same-tab links and outbound theme handoff. No changes to authentication or production configuration.

npm run verify passed lint, TypeScript, 30 unit tests, security checks, builds and 37 Chrome tests. Both Cloudflare dry runs passed at 364.34 and 360.12 KiB gzip. npm audit found zero vulnerabilities. Fixed the switcher's accessible name after axe flagged a visible label mismatch. The disposable local Worker logged its known TLS warnings. Design mirrors matched. The Me-Myself tracker records gallery and external-link limits.

Public previews are [WILL OS](https://will-os-design-v1.limziwei2004.workers.dev/) and [Me-Myself](https://me-myself-design-v1.limziwei2004.workers.dev/). Wrangler was signed out. The Cloudflare connector created separate Workers serving public files with no bindings. Production modification times remained unchanged. All 30 platform and 110 portfolio responses matched staged SHA-256 hashes. /app, /login, /api/session, /auth/pc and private asset probes returned 404 on both previews. Explicit owner links go to the protected production route. Chrome verified four-theme round trips, Reading Room, Gaming Room and the return wordmark at 390, 820 and 1440 px. Local visual review covered 18 pairs at those widths. Physical devices and non-Chromium engines remain unverified.

**Released on 14 December 2026.** The owner approved merging and deploying both projects. Both main branches fast-forwarded and GitHub and Cloudflare Workers Builds confirmed [Me-Myself 3bc3868](https://github.com/ZWLIM11/me_myself/commit/3bc386834c09619df9c48766b8be62d16750a447) followed by [WILL OS f97280a](https://github.com/ZWLIM11/will-os/commit/f97280a585e54e290535af5b20c1a2f919b1f095). Verified 13 portfolio and 28 platform responses against local files with text line endings normalized. Public platform pages retained the script restriction. Signed-out /app and /app/lab/codex redirected to /login. The session and private asset requests returned 401 and /api/codex returned 404. No owner credentials used.

Chrome on production passed all four theme round trips through the Reading Room, the home link, the Gaming Room and the return wordmark at 390, 820 and 1440 px. Both preview Workers remain separate.

**Next action** No release step remains. At the next device review, test touch navigation in mobile Safari and check the JobStreet link in a normal browser. Carry this documentation branch forward with the next approved change.


## Integrated Codex · 14 December 2026 · live on main at 833fb13

The owner requested a native in-page workspace with Windows sign-in startup and authorized merging the tested integration to Cloudflare. No real turns, billing, direct repository writes by Codex or remote shell access are authorized. Base is 1d7ece7 including the dfca904 release record. No previous desktop shortcut, install folder or port 4179 listener.

Browser chat, source editor, change preview, per-run approval, Worker ticket handling and the Windows tray package are implemented. The Chrome check exercised two simulated turns on port 4287 through a local Worker. Corrected an ambiguous diff selector. One subsequent login assertion received 503 and passed on isolated rerun and full verification. The existing manual and demo cases passed. Windows PowerShell 5 disallowed script files, so the packaging command uses the installed PowerShell 7 with no change to machine policy.

Checks passed. npm run verify covered lint, strict types, 30 unit cases, security scan, tracker, builds and 36 Chrome tests. The local Worker still logged disposable TLS certificate warnings. Both Cloudflare dry runs passed at 363.21 and 359.14 KiB gzip. npm audit found zero advisories. PowerShell 7 built and installed the verified bundle in the per-user app folder. Launched the actual Startup shortcut, confirmed its target matches Start menu and live tray, verified installed service hash and listener only on 127.0.0.1. Production origin preflight returned 204, missing authorization 401 and a different origin 403. CLI 0.177.4 and ChatGPT login status verified without running a task.

GitHub main and Cloudflare Workers Builds confirmed 833fb132c7ff80ded02106efb18cbad241989480. The public homepage, Me-Myself, portfolio, playground, gallery and three static assets matched the tested public build byte for byte. Live /login showed password and remember controls. Signed-out /app and /app/lab/codex redirected to /login (303). Both private scripts, /api/session and POST /auth/pc returned 401 with no-store. /api/codex returned 404. No production credentials used. Rechecked the tray process, shortcut targets, service hash and origin controls after release. GitHub About now describes automatic startup and the manual fallback.

Exact next action for owner acceptance is to sign into WILL OS on this PC, open Developer Lab → Codex Command Center, allow local access for this site if prompted and check for Ready for review. At the next normal Windows sign-in, confirm the tray starts automatically. The shortcut itself passed. A Windows restart and a signed-in live production run remain untested. Do not restart Windows, access the owner's session or use further Codex allowance for tests without explicit authorization.

## Codex companion · feature/codex-local · 14 December 2026

The owner requested live ChatGPT-backed Codex inside the Command Center and approved deploying the tested handoff link on main. Installed Codex 0.177.4 reported ChatGPT login. Reviewed protocol schemas and the official account, rate limit and turn APIs. The new two-turn authorization is exhausted. No other real tests or repository access authorized.

The protected codex.localhost companion and offline provider tests are implemented. Typecheck, 28 unit tests and two focused browser tests passed. Repaired a Node .localhost test lookup, a heading role and an unaccepted sign-out confirmation in the test. In two separately launched synthetic projects Chrome displayed the expected result for an attached JS arithmetic fixture (4 updates) and the corrected add function (14 updates). The initial harness matched the previous completion before submitting the intended follow-up. Fixed the wait to require the correct turn number. Only the first and the independent correction reached turn/start. Follow-up and interruption have offline coverage only. No personal data, API key or production credentials used. The Windows package lookup resolves the same executable as the tested CLI.

Release candidate checks passed on 14 December. npm run verify exited 0 with lint, strict types, 28 unit tests, 125-file secret and sink scan, all builds and 36 Chrome tests. Both Wrangler dry runs passed (357.91 KiB and 354.14 KiB gzip). npm audit reported zero advisories. The local workerd test emitted its usual disposable certificate warnings and passed all private route checks. The local owner Worker showed the setup link and returned 404 for the runtime POST even signed in. No change to public assets, deployed owner code, Wrangler bindings or the Me-Myself project.

**Released on 14 December 2026.** GitHub main and Cloudflare Workers Builds both confirmed dfca90423adbebf949088a71dd9ba93fbb44b55c. All five public pages and three public assets matched the tested build byte for byte. Live /app and /app/lab/codex redirected to /login (303), /api/session and both private JavaScript files returned 401, /api/codex returned 404. The sign-in page still offered password and remember controls. No production credentials used. The link itself passed in the authenticated local Worker test.

The first Windows batch launch from the automation host built the private bundle but did not retain a listener. A separate diagnostic verified a successful build and interactive terminal flags. Cause unconfirmed. Starting `node server/companion.mjs --open` directly inside an interactive Windows PowerShell session worked. On codex.localhost port 4178 the private pairing page returned 200, the Command Center redirected to login with 303 and a signed-out POST returned 401. Confirmed loopback-only listener. No pairing code in the repository or logs.

**Exact next action** — Owner pairs privately using the current terminal code. For future local starts, use `npm run codex:local` in interactive PowerShell. No additional AI tests authorized. For future development, include this docs/public-release record. The remaining acceptance gaps are true multi-turn and confirmed provider interruption tests, version upgrade review and authenticated production handoff verification. Direct repository modification and hosted execution are outside the approved scope.

## Production · 14 December 2026 · main 2500270

The owner approved pushing main and deploying V2 to production on Cloudflare. GitHub main fast-forwarded from 2213947 to 2500270eac42f1bb05523734c203b07b894e19aa. This is the exact tested V2.8 commit. No separate hosted preview was created. The merge passed git diff --check and npm run security (114 files). Cloudflare Workers Builds reported success for that commit.

After rollout, all five public pages and three assets returned 200 and matched the tested build byte for byte. The pages had CSP headers and no scripts. The login page offered password sign-in and the remember option without enrollment. Signed-out /app and /app/lab/codex redirected to /login with 303. The session API and compiled private entry returned 401. All five protected responses had no-store. No credentials, owner sessions or personal records were used in these checks. Me-Myself and the owner namespace were unchanged.

**Exact next action** — The owner can sign in at https://will-os.limziwei2004.workers.dev/app using the existing password. Confirm the chosen session duration, logout and private navigation on a trusted device. Live signed-in behavior and physical device checks are pending. No password reset or new setup is needed. Continue future changes from main with this docs/public-release report included. Obtain new approval before further production changes, paid services or Codex runtime tests.

## V2 development history · 13–14 December 2026 · feature/will-os-v2

The following entries describe checks before the production decision above.

V2.8 · 14 December · feature/will-os-v2. Added an opt-in separate preview, transactionally recorded subscription payments and rolled renewal dates, concurrent-change checks before data replacement, an elapsed-time guard against clock shifts and deferred workspace loading. See src/index.tsx, src/Workspace.tsx, src/app/{Boundary,Session,prefs}, src/database/store.ts, src/modules/{money,Finance,Backup}, server/local.mjs, tests and docs/V2_RELEASE.md.

- Final npm run verify exited 0 with ESLint, strict TypeScript, 23 unit tests, secret/sink and checkpoint checks, production/public/connected/private builds and 34 Chrome browser tests. No tests skipped. All 25 registered routes passed local workerd checks and the route accessibility scan. The test suite includes synthetic activation expiry, forged origin, throttling, password change, revocation, cross-tab logout, idle expiry, fresh backup authentication, draft recovery, tamper rejection, lock on offline and denied lazy module loading. Earlier Node DNS failure resolving sanctuary.localhost was corrected by exercising the endpoint in Chrome. Local HTTPS workerd logged CertificateUnknown messages for the disposable certificate. The signed-in browser assertions passed with the test context's certificate exception. No production TLS setting changed.
- npm run check:cloudflare exited 0 for both dry runs. Connected upload 354.18 KiB gzip vs 329.82 KiB baseline. Optional private Worker 350.32 KiB. npm audit exited 0 with zero reported vulnerabilities. Vite still reports ignored library module directives. The connected entry loads 74.48 kB gzip initially and the workspace loads 86.29 kB after the gate, compared with the original combined index at 152.34 kB. No over-500 kB chunk warning after splitting. The initial reduction does not reduce total signed-in bytes.
- An isolated Edge profile walked local public links and images, opened the synthetic launcher and ran nine axe checks across Obsidian, Silver and Ivory on the dashboard, analytics and Codex. No issues or external requests. Maximum time to the first visible main section was 392 ms in that local sample. This is not a production measurement. Screenshots regenerate under test-results via the suite. Desktop copies in the parent output folder are not required to resume.
- Release gates and external work are listed in docs/V2_RELEASE.md and docs/CODEX_INTEGRATION.md. The real read-only ChatGPT test is finished. No further real tests are authorized. Session limits apply only to this branch. Production, owner enrollment, provider credentials and original V1 portable packages remain untouched.

Checkpoints in order — bf11886 specification, ac91f6c owner sessions, 2b7d9ef launcher, c4bde99 daily tools, f8a8f0a modules, 7d70c29 system controls, 4061b04 Codex and 14a049a collections. The latest branch tip includes the release checks.

V2.7 · Collections.tsx adds manual movies, series, books and games, inventory linked to private PDFs and archive photos, warranty reminders, travel and food visits with offline coordinate plot, month and annual summaries. Creative.tsx adds crop alignment, zoom, neutral backgrounds and square highlight covers. Existing local Companion, timeline and separate publication copies preserved. Checks 21 unit tests, 10 targeted browser tests, lint, types, security, builds, both dry runs and audit passed after fixing the attachment selector scope and exact media format test. No map, Steam or model service used.

V2.6 · Codex.tsx and codexModel.ts add private Level A project profiles, manual task and release board, recovery templates, reviewed Markdown imports, optional metadata audit and official launcher. scripts/codex-probe.mjs is terminal-only. Checks npm lint, types, security, builds, 21 unit, 5 browser cases after heading and selector fixes, both dry runs and audit passed. Real approved CLI 0.177.4 test exited 0 after process-local connector isolation. One ephemeral ChatGPT turn, four streamed deltas and expected synthetic answer. No personal repo, paid API, extra turns or production changes. Real interrupt, resume, approvals, write and hosted execution remain gated. See docs/CODEX_INTEGRATION.md.

V2.5 · Added Controls.tsx, keyboard commands and private search by type, favorites, recent apps, profile-specific navigation, Silver, Ivory and Obsidian, in-app reminders, read and dismiss preferences. Checks types, lint, 19 unit, builds and security passed. Fixed inactive panel selectors and a startup timing assertion, then 13 browser tests passed with both dry runs and audit. Earlier routes and private tests also passed.

V2.4 · Added Finance annual and monthly reports, manual EPF entries and balance snapshots, career progression, recurring agenda transactions, workout trends, saved Studio pipelines, keyboard cells, exports, bookmarks, learning logs, scheduled flashcard reviews and ten body revisions per note. Journal already supports editable bilingual daily, weekly and monthly text/Markdown. Local imports remain values only. Checks 19 unit tests, 11 targeted browser cases across runs, lint, types, security, builds, dry runs and audit passed. Closed capture fields initially conflicted with labels and a hidden report cell duplicated the live balance. Mounted capture only on request and asserted the visible heading. No payroll estimates or external integrations enabled.

V2.3 · Daily.tsx, Capture.tsx and Layout.tsx add Malaysia greeting, local agenda, spending, learning, renewals, project cards, daily counts, profile-specific ordering, opt-in unencrypted task/note tab draft and undo guarded against edits. Checks lint, types, 17 unit, security and builds passed. Corrected an axe heading-order issue and scoped search test after adding the month field. 9 updated browser tests and 2 private cases passed, both Wrangler dry runs and npm audit exited 0.

V2.2 · src/identity.ts and public.tsx register eight public launch destinations, a project preview, a keyboard lightbox for original lake studies and public metadata. Books, Steam and photography stay on their verified Me-Myself anchors pending explicit asset permission. Checks lint, typecheck, npm test (17), security, both builds, 9 connected/shell browser tests, dry runs and audit passed after disambiguating two valid owner entry links.

V2.1 · Shared server/sessions.mjs for hosted and loopback sign-in, expiring signed activation, password and device controls, cross-tab locking and backup reauthentication in Session.tsx. Existing credentials preserved. New setup codes expire in 15 minutes. Old sessions and unused legacy setup codes cannot be reused on V2. Checks npm run verify, npm run check:cloudflare and npm audit exited 0 with 17 unit, 27 browser tests and no advisories. Expanded connected test passed password revocation. Additional phone warning test initially failed due to hidden aside, then both private tests passed after correction. Local TLS handshake warnings from workerd did not prevent HTTPS assertions.

Audit complete. Signed-out public pages and Me-Myself returned HTTP 200. Private routing reached password sign-in, with no setup field. No owner data accessed. Both owner implementations used a fixed 30-minute cookie and server record. Standalone Access uses upstream JWT expiration. Baseline npm run verify, npm run check:cloudflare and npm audit exited 0 with 15 unit and 27 browser tests, zero reported advisories. Connected upload 329.82 KiB gzip. Master mirrors, V2 source, AGENTS, ROADMAP and CHANGELOG updated. No production permission for this branch. Earlier operational notes below are historical.

Owner authorized all six sequential development phases, the public release and the connected Cloudflare site on 13 Dec 2026. Base b846635. See docs/ROADMAP.md for every unchecked item and limitations below. Live owner enrollment, external integrations and sensitive data acceptance remain open. Do not repeat finished phases.

## Live repair verification · 13 Dec 2026
Cloudflare Workers Builds reported success on main 2213947. Two fresh GET /login requests showed enrollment with HTTP 200 after the full-cost synthetic verifier self-check. The home page returned 200, /app and /app/settings redirected to /login and both /api/session and a compiled private file returned 401. No production password or code was submitted. Both deployment dry runs, exact trigger dry run and npm audit passed. Keep this record on docs/public-release until the next authorized release.

## Owner activation repair · 13 Dec 2026
- The owner saw a generic 503 after submitting setup on 9e3a7db. A signed-out check still showed enrollment and all required bindings were present. The original handler discarded exception details. A native password hashing limit is suspected, not confirmed.
- Replaced native PBKDF2 with pinned @noble/hashes on the server, preserving SHA-256, 600,000 iterations, salt representation and the verifier length. Added a one-time synthetic known-answer check on the first unregistered login page request. Runtime errors now return a retry message instead of claiming configuration is missing. No key rotation, account reset or migration.
- Lint, strict types, security scans, builds, 15 unit tests and 27 browser cases passed. Includes Unicode verifier compatibility, setup retries after mismatch, synthetic owner enrollment, session denial, logout and all private routes. Actual owner login and live logout are still pending. Check the six remaining acceptance items separately.

## Cloudflare production verification · 13 Dec 2026
Cloudflare Workers Builds succeeded for GitHub main 9e3a7db. All five script-free public pages returned HTTP 200, correct titles, navigation, headers and the expected stylesheet. Tested live at widths 360, 390, 768, 1024 and 1440. Three unauthenticated private deep links redirected to /login. The lock opened the first-use form. The private JavaScript file and session API returned 401. Public copies, demo API, service worker and unknown links returned 404. No activation request, owner password or real data used. Real sign-in remains owner-only. Store this report on docs/public-release until the next authorized main release to avoid a redundant deployment.

## Connected site · 13 Dec 2026
- Kept the private dashboard and 20 registered routes from the local version. Added a signed, one-time owner activation and password sign-in at the same hostname. The root Worker routes /app, /app/assets, /login, /auth/logout and /api/session. Only the public verification key is committed. The local proof is protected by Windows and ignored by Git. It matched the deployment verification key offline.
- Replaced the repeated public card with five static pages, an original moonlit landscape, illustrated links and a discreet lock. Verified existing Me-Myself destinations without editing that site. The public site runs no browser scripts. Personal records stay in browser storage, unencrypted.
- npm run verify passed lint, strict TypeScript, 14 unit tests, secret and tracker checks, builds and 27 Chrome cases. Workerd with synthetic keys covered setup, cross-origin denial, invalid code, repeat activation denial, 20 signed-in routes, session revocation, sign-out, password retry and throttling. A local self-signed test certificate caused handshake diagnostics during the browser suite. Browser checks passed including all public routes at five widths and axe. Both Cloudflare dry runs passed and npm audit found zero vulnerabilities.
- Open gates include real owner-controlled acceptance, the six roadmap items and separate privacy review. Cloudflare Access is optional for a future isolated hostname. Never deploy the unauthenticated demo.

## Public release · 13 Dec 2026
- The owner approved merging and deploying the public site. GitHub main advanced from a9e1b48 to be5bae49c9487789b62df629bf7ec3f7929c6d2f by fast-forward. Cloudflare Workers Builds reported success for that main commit. The [public site](https://will-os.limziwei2004.workers.dev/) is active. The connected trigger builds from the repository root and publishes dist/public only.
- The public build and dry run passed using the exact trigger command in README. A fresh Chrome profile at 390 × 844 confirmed HTTP 200, expected headings and titles, Me-Myself links, no horizontal overflow and all four configured security headers on /, /me-myself, /portfolio, /playground and /gallery. Both JavaScript and CSS matched the local public build byte for byte. No page errors.
- HTTP 404 confirmed for /app, /app/settings, /api/session, /api/demo, /sw.js, /sanctuary/index.html, /owner/worker.mjs, one compiled private script and /missing. Me-Myself was unchanged. No private deployment or Access configuration. All six existing roadmap gaps remain open.
- The trigger covers every path on main, including documentation. Keep this follow-up on docs/public-release until the next authorized release.

## Owner sign-in and Workers Builds · 13 Dec 2026
- Built local enrollment, Windows launcher, rate-limited sign-in, 30-minute sessions, protected files, logout, cross-tab locking and a separate embedded Cloudflare Worker. No preset credentials. The local demo remains unauthenticated. Browser records are unencrypted and persist after logout.
- The original public build passed but unconfigured Wrangler tried to rewrite vite.config.ts and detected all of dist. Added explicit public-only wrangler.jsonc, a build guard, pinned CLI 4.173.1 and a separate private config. The main trigger was checked read-only. No DNS, production, Me-Myself or Access changes.
- The final npm run verify passed lint, strict types, 14 unit tests, source and tracker checks, all builds and 25 Chrome cases. The two new Edge cases passed. npm audit found zero known vulnerabilities. Signed test identities use ephemeral keys. Both Wrangler dry runs passed. Local Wrangler served all five public pages and both public assets with CSP and returned 404 for eleven private or unknown paths. A real Windows terminal in an isolated copy accepted a disposable test phrase and passed sign-in and logout. Fixed terminal cleanup order after a sandbox restriction, then repeated enrollment, login, logout and denial successfully. The Windows archive contains 26 files and excludes owner settings. No configured copy is distributed.
- Remaining blockers include private deployment approval, disabled Cloudflare Access and an untested real identity provider. Do not put personal data in the workspace. The six roadmap checks stay open.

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

Next at checkpoint — The public site is live. Carry this release record into the next approved main update. Keep The Sanctuary separate. For an independently approved private preview, enable Access, configure the owner policy, MFA, hostname, issuer, audience and email per docs/SANCTUARY.md, then test signed-out, wrong identity, alternate hostname, owner login, expiry and logout with synthetic data.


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
