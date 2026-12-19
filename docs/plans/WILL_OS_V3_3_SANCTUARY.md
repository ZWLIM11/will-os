# WILL OS V3.3 | The Sanctuary

**Private workspace review, UI specification and development plan**
20 December 2026 MYT · Windows laptop and phone · One developer

**For Codex** — Read the whole file for context. Section 5 is the implementation prompt. Only milestone A is in the first implementation scope. Sections B–D describe subsequent work.

## 1. Verdict

Make Overview answer two questions immediately. **What do I need to do today? What would I lose if this device disappeared?** Ship the new Overview and recovery status together. Follow with faster entry and safer editing. Keep the rest of the workspace familiar.

### What the evidence supports

I reviewed the supplied 19 December release brief and selected files at [8ec1910](https://github.com/ZWLIM11/will-os/tree/8ec19107b4227bd43d2696ce431c2db9d45dca0f). The brief reports a production release and signed-out checks. I did not independently verify the deployment, sign in, inspect a private screenshot, run tests or measure real phone performance. The layouts below are proposals. Likelihood and effort are estimates.

| You can reasonably use | Where confidence must stop |
|---|---|
| Task capture, notes, reports and a personal ledger in a trusted browser | The browser holds local records without a separate vault. Masking and logout leave records on disk. A phone can show a different dataset under the same account. |
| Encrypted manual exports and reviewed merges | A file that reopened once may be missing today. It may exclude later edits. Successful import proves only the selected operation. |
| Hosted gallery management and separate photo recovery | The hosted catalogue can be visible while the phone ledger is empty. A processed copy cannot replace an original or restore a previous public URL. |
| Windows companion with explicit turn approval | A lost reply leaves execution uncertain. Phone planning stays on the phone unless transferred manually. |
| Report switching with a dirty-edit dialog | A terminated tab can still lose in-memory text. Device recovery tests with sample data say nothing about a particular personal file. |

**Practical rule for today.** Keep an independently accessible encrypted export, keep the passphrase separately and preserve photo originals. Reopen the exact file after important work. Keep irreplaceable information elsewhere too. Use disposable profiles and synthetic records throughout this implementation. Never paste secrets, personal rows or backups into Codex.

### Coverage the UI must communicate

- A complete v2 `.will` covers all 36 current record categories including empty categories, saved attachments and planning records. Derive the count from the schema. The current application limits are 30,000 records and 50,000,000 bytes before encryption. A partial export covers only its selection. Keep the v1 merge reader.
- `.willphotos` covers up to ten processed gallery copies per file. Preserve originals independently. Opening a file must never upload or publish anything.
- Preferences, optional tab drafts, deletion markers, verification evidence, session-only spreadsheet sources, unsaved previews, sign-in credentials, hosted services and companion installation need separate handling. A complete workspace export cannot recreate the entire device.

See the [recovery runbook, lines 3–41](https://github.com/ZWLIM11/will-os/blob/8ec1910/docs/RECOVERY.md#L3-L41) and [device readiness, lines 5–14](https://github.com/ZWLIM11/will-os/blob/8ec1910/docs/V32_READINESS.md#L5-L14).

## 2. Five ranked findings

Priority reflects potential harm. Implementation order also accounts for dependencies and how quickly a change can help.

| Rank | Realistic failure or friction | Likelihood | Impact | Confidence | Smallest useful fix |
|---|---|---|---|---|---|
| 1 | Last week's file still says verified after today's expenses. A changed value can even retain its timestamp. | High for later edits, unknown for preserved timestamps | Critical loss of recent work | High for logic | Separate file check, current content and restore evidence. Offer one next action on Overview. |
| 2 | A lost laptop is revoked. The owner assumes local records are erased and the phone has a copy. | Medium for misunderstanding, loss frequency unknown | Critical privacy and recovery risk | High for storage boundary | Surface “This browser only” and explain revocation at the decision. Rehearse loss independently before a live vault. |
| 3 | A user starts a task, changes type to expense and loses the title. A report disappears after an app switch. | Medium to high with frequent mobile use | High for long drafts | High for form reset, medium for actual phone behavior | Open the right form directly, preserve input during switches and expose an explicit save in the editor. |
| 4 | A phone body edit overwrites a laptop title when a whole incoming note is selected. A deleted item returns after history expires. | Medium with manual transfers | High | High for merge rules | Add a note-only comparison and manual combined preview. Require review of incoming-only items when deletion evidence is incomplete. |
| 5 | A delayed upload or missing Codex response prompts a second attempt. | Medium under unreliable connectivity | Medium to high | High for available safeguards, medium for frequency | Make the existing read-only status check the primary action. Keep a new attempt and publication separate. |

### Evidence behind the ranking

1. [backupStatus.ts L29–75](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/modules/backupStatus.ts#L29-L75) fingerprints the encrypted file separately from an ID/time signature. [L76–169](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/modules/backupStatus.ts#L76-L169) computes reminder eligibility from age and matching evidence. The separate change hook does not determine that eligibility. A pending async result can also leave a previous comparison visible briefly. Treat that as a test case.
2. [Backup.tsx L43–98](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/modules/Backup.tsx#L43-L98) already explains device loss inside a disclosure. Promote the consequence to the relevant action. [V31_TRUST.md](https://github.com/ZWLIM11/will-os/blob/8ec1910/docs/V31_TRUST.md) describes isolated prototypes. Browser storage can be cleared or evicted under [browser storage rules](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).
3. [Daily.tsx L319–325](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/modules/Daily.tsx#L319-L325) already provides typed shortcuts. [Capture.tsx L75–95](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/modules/Capture.tsx#L75-L95) limits optional tab recovery to tasks and notes. [L137–202](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/modules/Capture.tsx#L137-L202) resets on type change. [Journal.tsx L66–98](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/modules/Journal.tsx#L66-L98) uses an exit warning. [MDN describes when mobile browsers can skip it](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event).
4. [recovery.ts L89–116](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/database/recovery.ts#L89-L116) chooses whole rows. [store.ts L136–169](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/database/store.ts#L136-L169) records deletion history after transaction completion. [deletion.ts L5–37](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/database/deletion.ts#L5-L37) caps it at 500 entries and filters out entries aged 90 days or more. A missing marker proves very little.
5. [restoreStatus.ts L8–22](https://github.com/ZWLIM11/will-os/blob/8ec1910/src/modules/restoreStatus.ts#L8-L22) compares IDs, receipts and catalogue revision. “Present” means a matching target exists. It makes no claim about identical image content. The supplied brief §D and [project guidance L8–10](https://github.com/ZWLIM11/will-os/blob/8ec1910/AGENTS.md#L8-L10) describe status-only Codex checks.

## 3. Sanctuary UI and workflow critique

### Design direction

Use a quiet, compact workspace with a single page heading, readable lists and a restrained accent. Let tasks take the most space. Keep private values out of navigation. No new landing screen, carousel, decorative statistics, oversized greeting, gradients or persistent success banners. Use the existing private shell, routes, design tokens and icon set. Find their current locations before editing. The following diagrams use fictional data and show hierarchy, not required copy.

#### Laptop · proposed 1440 px layout

```text
WILL.  Sanctuary      Search workspace   Ctrl K      Hide previews   Alerts   Profile
────────────────────────────────────────────────────────────────────────────────────
Overview          Today                                      Sunday, 20 December
Pinned            Personal ▾                       + Task    + Expense    + Note
  Tasks
  Notes           Next up                              This browser only
  Finance         □  Review weekly report    10:00     Local records unencrypted
                  □  Renew subscription     Today     Automatic sync off
All apps          □  Prepare meeting notes  Today
  Work            View all tasks                       Backup
  Life                                                 File checked 13 Dec
  Knowledge       Continue                             Local records differ
  Archive         Note · Weekly outline                Restore test unrecorded
  Developer       Project · Portfolio                  [Create updated backup]
                                                       Recovery details
                  This month
Settings          Expenses hidden   Open ledger        Portfolio · Manage gallery
```

- **Shell.** Keep existing destinations and profile-specific ordering. Use a 224 px desktop sidebar, 24–32 px content gutters, a flexible main column and a 300–340 px secondary column. Cap work content near 1280 px. At 900–1199 px collapse the sidebar or move secondary content below the main list as space requires. Preserve the active route and focus when collapsing. Keep all apps reachable. No duplicate mobile and desktop focus targets.
- **Header.** Reuse search, masking, notifications and profile controls. Show a shortcut only if bound and tested. Keep the app name in the shell once. Use “Hide previews” and “Show previews” with the actual state. Never label masking “Lock”. Avoid badge counts unless linked to actionable items.
- **Overview.** Retain today's agenda, existing widget preferences, reviews and reminders. Show up to five relevant tasks plus “View all”. Put overdue items above the next due items. Keep existing completion and guarded undo. A quiet empty state says “Nothing due today” and offers “Add task”. Reuse the current typed capture buttons, including access to Journal. Do not add a second toolbar. Place recovery near the top and the portfolio after everyday work.
- **Continue.** Reuse existing permitted recent items only. If no safe source exists, omit the section. Never introduce a new activity log for decoration. Respect masks on titles, amounts, thumbnails, search snippets, accessible names and toasts. Retain intentional reveal inside authorized editors.
- **Recovery.** Keep browser scope and a short factual status visible. Expand details in Settings using the existing recovery section. Give one primary action per state. No combined safety score. Show dates in the configured zone, default Asia/Kuala_Lumpur. Display exact time and zone in details.

#### Phone · proposed 390 px layout

```text
WILL.                                   Hide
Today                         Personal ▾
This browser only · Sync off
[+ Task]    [+ Expense]    [+ Note]

Backup needs updating
File checked 13 Dec · Records differ
[Create updated backup]       Details

Next up                         See all
□ Review weekly report            10:00
□ Renew subscription              Today

Continue
Note · Weekly outline
───────────────────────────────────────
Today       Tasks       Search      More
```

Use a single search entry in the bottom bar when it is present. Keep masking in the header. In milestone A keep existing navigation and only change Overview and recovery surfaces. In B test the bottom bar with the existing menu before replacing any navigation. “More” exposes every module and Settings. Reuse the owner's pinned shortcuts where supported.

- Under 900 px use one column, 16 px gutters and a compact recovery row. Place an actionable warning before the task list. When there is no action due, collapse to a single status row below the first tasks. Keep Quick Capture near the top. Respect browser safe areas and leave space below the last item for fixed controls.
- Use a full-height sheet on small phones for editing. Keep Save and Cancel reachable with the keyboard open. Restore focus to the opener. Back or Escape dismisses a clean sheet. Guard dirty exits. Avoid stacking dialogs. Reflow at 320 px, large text, landscape and 200% zoom. Allow internal scrolling for wide data tables with labeled regions.
- Replace desktop side-by-side comparisons on phones with a field-by-field list showing “This browser”, “Backup” and “Result”. Retain decisions when switching fields. Put a review summary before final confirmation.

### Visual specifications for all private modules

| Element | Proposed rule |
|---|---|
| Type | Existing fonts and bilingual fallback. Page title 26–30 px, section title 18–20 px, body and inputs 16 px, supporting text 13–14 px. Wrap long English and Chinese titles. Use tabular figures for MYR and times. |
| Spacing | 4/8/12/16/24/32 px spacing scale. Use 12–16 px inside panels and 24 px between sections. One divider or surface shift per group. Avoid nested cards. |
| Themes | Obsidian uses dark neutral surfaces and warm white text. Ivory uses a warm light base and ink text. Silver uses cool gray surfaces. System follows current OS preference. Reuse semantic tokens for surface, ink, muted, border, focus, action, warning and error. Scope changes to Sanctuary. |
| Controls | One emphasized action per panel, secondary text links, meaningful icon names. Aim for 44 px touch targets, visible focus, 4.5 to 1 normal text contrast and 3 to 1 control boundaries. Pair color with words. Disable motion when requested. |
| Feedback | Load with neutral placeholders. Distinguish empty, hidden, offline, denied, stale and failed. Announce save results politely. Keep failures beside the affected field. Avoid exposing record contents in error messages. |
| Module pattern | Tasks use grouped rows. Finance uses a single period selector, masked totals and ledger. Notes use list/editor on desktop and drill-in on phone. Reports keep period, save and dirty state visible. Gallery separates Private drafts and Published. Codex separates Plan, Review and Run. Settings groups Account, This browser, Recovery and Appearance. Adopt progressively without rewriting working modules. |

### Six workflows to validate

#### 1 · Lost laptop

**Laptop before loss.** From Recovery details, show the export date, covered categories, saved record count and omissions. Explain that an export kept only on the laptop can disappear with it. Offer a short independent recovery checklist.

**Phone after loss.** Show “This browser has no local records” only after loading succeeds. Keep “Start here” and “Import an encrypted backup”. Add “Lost a device?” linking to the existing session manager. Explain before revocation, “This ends the hosted session. Files and local records remain on that device.” Require explicit revocation and confirm the server result. Then open the file locally in preview and compare it with phone rows by category.

Use “In this file only”, “On this phone only”, “Different” and “Same”. If there is no independent inventory of the missing laptop, say “Changes made after this backup are unknown.” Never calculate an exact missing count from a lost device. Keep gallery, originals, preferences and companion recovery separate. Skip a forced tour. Never merge or replace on file selection.

#### 2 · Verified last week, edited today

On both devices, show three independent facts. “File reopened 13 Dec”, “Local records differ” and “Restore test not recorded”. On laptop, expand evidence inline. On phone, use a short summary and deep link to the same detail. A difference includes deletions. Avoid claiming an exact number of new records without a full comparison.

Use the first applicable row. Keep the existing schedule and snooze rules separate from factual status.

| Condition | Overview text | One primary action |
|---|---|---|
| Data loading or comparison pending | Checking this browser… | Wait for result, no premature prompt |
| Read error or invalid evidence | Backup status unavailable | Review recovery |
| Empty browser without baseline | No records in this browser | Review import options |
| Local data without a tracked full export | No full export recorded here | Create full backup |
| Known difference, even if the old file was verified | Local records differ from the export | Create updated backup |
| Tracked file generated, matching check missing | Download requested · file unchecked | Check exported file |
| Legacy evidence or comparison unavailable | Current contents unconfirmed | Compare with file |
| Matched content, reminder interval elapsed | Backup reminder due | Create full backup |
| Matched content and checked file within interval | File checked · records matched at [time] | View recovery details |

**Engineering choice for A.** Keep exact encrypted-file fingerprint verification. Compare the reopened complete image with a consistent local snapshot using the existing full-row equality helper after checking its semantics. Include field values, IDs, kinds, timestamps and attachment content. An ID/time difference can establish divergence. An ID/time match alone cannot establish equality. Keep full comparison results in memory only, associated with that file and snapshot. Invalidate on local or peer writes, import, erase, changed baseline, lock or session end. After reload show “Current contents unconfirmed” until a fresh comparison when needed. During ordinary use do not ask for a passphrase on every visit. Make recheck optional. If snapshot freshness cannot be proven, display unknown. Never persist plaintext copies, per-record hashes or extra private history for this feature.

Keep the file check date even when content changes. Retain “Last successful import” as its own line. Without independently scoped rehearsal evidence use “No restore test recorded here”. A synthetic test must never mark personal data as restored. A read-only check leaves imported row count at zero.

#### 3 · Phone body edit, laptop title edit, later deletion

On laptop, compare the local title and incoming body side by side. On phone, pick a source for each eligible note field, then preview the combined note. Default to keeping local. Without a common ancestor the app cannot tell which side edited which field. Require explicit selections. Limit field composition to simple note title and body. Keep relationships, revisions, attachments, finance and linked entities on existing validated paths. Reject stale previews and preserve transactional rollback.

For a known deletion, default to “Keep deleted”. Offer explicit “Restore from file”. For an incoming-only row with incomplete history, label its origin uncertain and offer review before inclusion. If the laptop row is absent from an incoming file, keep it. Never interpret absence as deletion. Preserve checkpoint and typed confirmation for replacement. Remove repeated category prompts only when the user has made the same selection in this preview.

#### 4 · Phone app switch during writing

Laptop and phone editors show “Unsaved” and a reachable “Save a copy” under the original date. Explain that a saved report becomes an ordinary unencrypted local record. Display “Saved on this browser” only after commit. On failure preserve text, date, selection and focus. Guard in-app navigation, browser Back where supported, source changes and close. Never delay security lock or logout to keep a draft visible.

Keep sensitive working text in memory by default. Preserve the existing optional task/note tab recovery setting with a clear unencrypted warning. No new plaintext report, expense, credential or payroll autosave. A killed tab can lose unsaved edits. Offer an explicit encrypted draft export only as a later, separately tested option if normal save cannot meet the need. A background event cannot guarantee persistence.

#### 5 · Gallery receipt expired or Codex reply missing

On laptop, show the existing catalogue check next to the affected photo. On phone, show a single item with a private preview and clear status. If history is missing, the file is newer, or the revision gap reaches 200, request catalogue comparison where receipt evidence is insufficient. Compare candidate thumbnails manually. If uncertain, pause. Retry the same queued operation with its original ID. Creating a replacement for a deleted copy requires a new operation ID and explicit private staging. Publishing remains a separate preview and approval.

For an uncertain Windows turn, show “Outcome unknown” and “Check last turn”. A status lookup cannot send a new prompt. If the ID is missing, say “We cannot confirm whether it ran.” Allow a deliberate new turn only after warning and fresh approval. On phone offer Edit, Save here and Copy. Keep an explicit planning mode available even if browser detection is wrong. No automatic handoff, API fallback or allowance claim. Avoid storing prompt contents in a new history.

#### 6 · Capture in 30 seconds

Laptop — select Task, type the title and press Enter in the single-line field. Preserve multiline Enter and input-method composition. Phone — tap Expense, enter an MYR amount on a decimal keyboard, add a short title and save. Keep today visible and editable. Use existing validation, category rules and stored types. Hide optional fields under “Details”. Never guess an amount or payee. Switching type retains compatible fields and keeps incompatible fields isolated in memory. Never copy private expense text into task draft storage. Guard close when dirty. After save show “Saved here” with the existing stale-safe Undo. Prevent double submits.

**Measure before and after.** Use the same signed-in starting screen, device and fixtures. Run ten trials each for task and expense on each device per version. Alternate task order. Time until a successful write is confirmed. Record median, slowest run, interactions, validation retries, lost entries and duplicates. Proposed goal per flow and device is at least 9 of 10 under 30 seconds, zero lost or duplicate writes and a lower median or fewer interactions without slower completion. Record aggregate results locally only. Label emulation separately.

## 4. V3.3 roadmap

Estimated **14–23 developer days** across four sequential milestones, excluding time waiting for hardware access or owner decisions. Each uses existing tooling and synthetic data with **RM0 planned additional monthly spend**. These are scope estimates. No provider pricing or entitlement is assumed. Each milestone can be reviewed independently. Only A is requested in the prompt below.

### A · Overview and recovery accuracy · 3–5 days

- **Depends on** the existing Overview, widget settings, shared backup status, full export and transfer preview. Inspect current HEAD for newer behavior. Capture a synthetic visual baseline before changes.
- **Deliver** the private Overview hierarchy, scoped styles, typed shortcuts using existing handlers, responsive recovery panel, consistent evidence and action across Settings, Overview and Notifications. Preserve reminder suppression without hiding factual status. Keep the present navigation and record formats.
- **Accept** all state-table cases, including a preserved-timestamp edit, changed attachment, wrong file, suppressed download, older and partial files, cross-tab mutation, delayed comparison and unreadable storage. Verify that no preview writes rows. Inspect all themes, keyboard focus, privacy masking and phone reflow. Provide paired screenshots from synthetic profiles with no secrets.
- **Rollback** revert the UI and derived status logic. No database migration, new service or export format. Keep readers and existing evidence intact.
- **Owner decision** review visual results and approve any production release separately. No account, provider or spending changes.

### B · Capture and editor safety · 3–5 days

- **Depends on** A’s usable Overview and a baseline capture timing run. Retain the working forms, routes and validation.
- **Deliver** direct entry, keyboard-friendly sheets, dirty navigation protection, safe type switching and explicit save. Test the phone navigation proposal with all modules accessible. Apply the shared private layout to Tasks, Finance, Notes and Reports in small changes.
- **Accept** the 30-second protocol, Chinese input composition, failed save and retry, Cancel, Back, Tab, Escape, undo after a concurrent edit, keyboard open, rotated screen, session expiry and simulated process loss. Confirm no newly persisted sensitive drafts. Treat tests on a resized desktop window as emulation.
- **Rollback** revert capture, editor and navigation components separately. Preserve committed records and previous draft preferences.
- **Owner decision** approve any new persistent draft policy or replacement of the existing navigation after viewing comparisons. Keep current defaults meanwhile.

### C · Safe transfers and retries · 4–7 days

- **Depends on** A’s evidence states, B’s accessible forms and the existing transactional recovery planner. Use separate disposable profiles and mock gallery and companion services.
- **Deliver** explicit note title/body composition, uncertain deletion review, comparison summaries, status-first retries and consistent Gallery and Codex queue layouts. Keep the existing opt-in deletion history policy.
- **Accept** independent title/body edits, both sides editing the same field, delete versus edit, expired and disabled history, repeated imports, lost response, concurrent write, quota failure and rollback. Confirm reference validation, no accidental overwrite, no duplicate upload after a known retry, no publish and no second turn from a status check. Exercise receipt gaps of 199 and 200 and a missing request ID.
- **Rollback** revert the new selection and status views, retain compatible readers and receipts. Reverting code cannot reverse applied changes, uploads or execution. Use disposable data only.
- **Owner decision** separate approval for changing retention, real imports, destructive replacement, real uploads, publication or live Codex execution.

### D · Independent recovery and vault readiness · 4–6 days

- **Depends on** the [V3.2 readiness checklist](https://github.com/ZWLIM11/will-os/blob/8ec1910/docs/V32_READINESS.md#L16-L38) and [trust design](https://github.com/ZWLIM11/will-os/blob/8ec1910/docs/V31_TRUST.md). Begin gathering physical-device evidence as soon as devices are available. Keep rehearsal code outside production bundles.
- **Deliver** a reproducible synthetic laptop-loss exercise, documented results, unresolved risks and a go/hold recommendation. Keep account recovery and vault decryption independent. A functioning login cannot recreate missing ciphertext. Test a separately accessible synthetic encrypted copy and independent recovery material without the laptop.
- **Accept** three runs per device on Windows and a physical phone. Record OS/browser, median and worst time, storage headroom, peak memory and battery observations where measurable. Mark unavailable metrics unknown. Test native screen reader, large text, touch keyboard, wrong recovery proof, interrupted writes and rotation, stale writers, background lock, peer lock and successful rollback. Compare fields, attachment bytes, references, preferences and sample draft against their respective expected sources. If local files cannot run on the phone, log blocked. Never publish the harness as a workaround.
- **Rollback** discard disposable profiles and test outputs. Leave production data and current hostname unchanged.
- **Owner decision** choose hostname before origin-bound enrollment. Approve recovery approach, factor enrollment, migration, production release and old plaintext retirement separately. A failed or untested recovery step keeps migration on hold.

### What waits and why

**Live whole-workspace vault and MFA.** These are the next privacy priorities after the recovery evidence exists. Decide whether to retain the current origin or isolate the private host. Review browser data transfer, cookie boundaries, bindings, companion allowlists, gallery routes and credential scope before moving anything. Preserve the script-free public site. Test account recovery without the laptop and vault recovery without relying on the account password. See [NIST account recovery guidance](https://pages.nist.gov/800-63-4-Implementation-Resources/account-recovery/index.html).

Before moving real records, verify an independent complete backup and separate coverage for settings and drafts. Include private fields, attachments, references, search data, preferences and retained drafts in the protection boundary. Stage separately, compare full content and links, reject stale writers, test interruption and switch atomically. Keep a tested return path and document remaining plaintext copies and old encrypted copies. The owner decides when to retire them. A locked vault cannot protect content already visible in an unlocked compromised browser.

**Automatic sync.** Manual merge lacks reliable shared ancestry and portable deletion history. Before a two-device rollout, define authenticated encrypted changes, stable revision ancestry, per-device ordering, duplicate rejection, replay detection, transactional deletion markers, acknowledgment and retention rules. Require explicit conflict handling, offline divergence tests, interrupted transfer recovery and a full rescan for devices older than retained history. Test device removal, rejection of future writes from removed devices and key rotation. Old copies can remain readable. Measure storage and traffic and agree on a cost ceiling before enabling any service. Exclude credentials, grants, temporary drafts and photo originals by default.

**Other integrations.** Leave Calendar simulated, keep the companion approval flow, preserve the separate Me-Myself deployment and postpone new paid services. Finish the private daily workflows before extending the dashboard. Do not rebuild the public site.

## 5. First implementation prompt for Codex

Copy the block below into Codex with this Markdown file attached. It also works as a standalone brief for milestone A.

```text
Work in ZWLIM11/will-os. Implement V3.3 milestone A only, the private Sanctuary Overview and recovery accuracy update. Make the working code changes and tests locally. Stop after A with evidence and a handoff.

Read the applicable AGENTS.md, PROGRESS.md, CHANGELOG.md, WILL_OS_MASTER_PLAN.md if present, docs/RECOVERY.md, docs/V32_READINESS.md and docs/V31_TRUST.md. Use sections 1–4 of the attached V3.3 plan as context when available. Inspect git status, current branch and HEAD. The reviewed snapshot was 8ec1910. Preserve newer work and unrelated changes. Do not reset to that commit. Use a dedicated local feature branch where appropriate. Follow current project instructions and inspect package scripts before running them.

Use synthetic fixtures and disposable local profiles only. No production credentials, personal backups, private user records, live providers, actual companion turns, new spending, installation on owner devices, push, merge, deployment, account changes, destructive operations, migration or publication. Keep the public site script-free, Me-Myself untouched, existing routes and all modules accessible. Preserve session checks, masking, explicit approvals, existing reader formats and rollback protections.

1. Locate the actual private shell, Overview composition, styles and tests. Inspect src/modules/Daily.tsx, Capture.tsx, Backup.tsx, backupStatus.ts, Transfer.tsx, Controls.tsx, Settings.tsx and src/database/store.ts and recovery.ts or their current equivalents. Capture synthetic before screenshots of Overview and Recovery at 1440 and 390 px when available. Record baseline failures separately.

2. Improve only the private Overview and recovery surfaces. Use existing theme tokens and restrained typography. Desktop has a flexible Today column and a 300–340 px recovery column when space permits. Use 24 px gutters and a single column on narrow screens with 16 px gutters. Keep the current navigation, profile settings, customizable widgets, review reminders and existing Task, Expense, Note and Journal capture handlers. Avoid duplicate controls. Surface today's work and a compact recovery summary before portfolio management. Keep masked content out of previews, accessible labels and toasts. Preserve English and Chinese, all four themes, keyboard access, focus return and reduced motion. Reuse existing dependencies.

3. Separate local browser scope, file creation, exact file reopening, comparison with current records, reminder due date, last import and restore rehearsal. Explain that browser records are unencrypted, automatic sync is off and revocation ends hosted access while local data remains. Never claim an exact missing count for an unavailable laptop. Use the configured time zone, default Asia/Kuala_Lumpur. Keep one primary action per state. Loading waits. Read errors lead to review. Empty browsers offer import or start. Missing exports offer creation. Confirmed changes offer updated export, even after verification. Pending exports offer file check. Unknown comparisons offer optional compare. Due backups offer creation. Checked, matching files offer details. Preserve the user's reminder interval, snooze and dismissal without erasing evidence or creating repeated prompts.

4. Keep SHA-256 file matching and the existing complete-file baseline rules. Never use ID/time equality alone as evidence of equal content. During a validated read-only full-file preview, compare all row fields and attachment content with a consistent snapshot using the existing sameRows helper after verifying semantics. Keep the comparison in memory and scoped to that file and snapshot. Invalidate on data or baseline changes, peer writes, session end and late async results. Degrade to unknown when freshness is uncertain. Avoid repeated full database hashing on render. Add no plaintext copies, persistent per-row fingerprints or new telemetry. Keep partial, older, legacy, checkpoint and gallery checks separate. No new schema or backup format. Never count a preview, import or synthetic drill as proof of a personal restore.

5. Cover preserved timestamp edits, different attachment bytes, reordered equal rows, addition, deletion, cancellation, wrong passphrase, wrong file, stale comparison, simultaneous tabs, reload, legacy evidence, incomplete files, empty versus loading, quota errors, disabled alerts, reminders across local midnight and read-only checks with zero row writes. Verify narrow 320/390, tablet and desktop widths, enlarged text, focus, masking and all themes. Test every action and deep link. Correct visual issues and capture after screenshots from synthetic profiles. Distinguish emulation from hardware checks.

6. Update AGENTS.md with durable guidance, PROGRESS.md with completed work, outstanding checks and exact resume step, CHANGELOG.md with user-facing changes and docs/RECOVERY.md with semantics and rollback. Preserve history. Run applicable project checks including npm run verify and npm run check:cloudflare after confirming both Cloudflare invocations are dry runs only. Use local fixtures. Report failures, skipped checks and blockers honestly. Never weaken tests to obtain a pass.

7. Return changed files, before/after evidence, test commands and results, privacy implications, rollback instructions and remaining physical-device checks. If interrupted, record the current branch, completed changes, failing check and next specific action in PROGRESS.md when possible. On restart inspect the working tree and trackers and continue only unfinished milestone A work. Stop before milestone B, deployment and all real account or data changes.
```
