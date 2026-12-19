# WILL OS V3.2 review and roadmap

Review baseline · [V3.1 release 69af6c6](https://github.com/ZWLIM11/will-os/tree/69af6c60f50cb1a73e471ff2a1bd019f0f93a9be) · Windows laptop and phone

## Recommendation

**Make V3.2 the release where the owner can tell what is saved, what can be recovered and what still needs attention.** Start with the report editor and backup status. Both produced repeatable problems in Chrome. Then make moving between the laptop and phone safer. Keep automatic sync behind a separate decision.

For everyday use, keep using quick capture, the journal, reviewed exports and private gallery drafts. Until the fixes ship, save a report before switching periods. For important records, keep an encrypted file separately, reopen it, check the date and coverage, and rehearse a restore in a disposable profile. Keep original photographs separately. Signing in on a second device does not copy local records.

## Five priorities

Likelihood is a judgment about the workflow, not a measured incident rate. The first two findings were reproduced locally. The remaining three come from code and release documentation.

| Rank | User problem | Impact | When it occurs | First change |
| --- | --- | --- | --- | --- |
| 1 | Unsaved report text can disappear | High | One click after editing | Guard every action that replaces a draft |
| 2 | Backup reminders disagree and verification lacks scope | High | A custom schedule, an unchecked download or an unrelated file | Use one backup status across all screens |
| 3 | Manual merges can revive deleted records or obscure changes | High | Two devices edit or delete related records | Show field differences and remember deletions locally |
| 4 | A lost laptop can leave readable data behind | Very high | Device or browser profile loss | Rehearse account recovery and whole-workspace encryption before migration |
| 5 | A gallery recovery receipt can outlive the restored photo | Medium to high | A recovered draft is deleted and the same backup is opened again | Check whether the recovered copy still exists |

### 1. Protect writing in progress

**Reproduced.** I entered a unique paragraph in Work Journal → Editable report and selected Monthly. The paragraph disappeared. No confirmation opened. The dedicated Weekly Review already prompts before replacing existing text. The regular period buttons and saved-report loader assign the draft directly.

Use one replacement action for Daily, Weekly, Monthly, opening a saved report and clearing the preview. For modified text, offer **Save a copy**, **Discard edits** and **Keep editing**. If saving fails, preserve both the text and its original date. Changing the review date should never quietly reassign a previous draft. Avoid automatically saving sensitive drafts in plaintext browser preferences.

**Acceptance** — Type a unique phrase, exercise each action and verify that cancelling preserves the exact text, date and selection. Force a save failure. Check keyboard focus and phone layout. A selected journal snapshot should still replace its linked source in a weekly report without duplicating it.

Evidence · [Journal.tsx, lines 85–155](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/modules/Journal.tsx#L85-L155) and [saved report loader](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/modules/Journal.tsx#L228-L241).

### 2. Tell the owner which backup was checked

**Reproduced.** I used a disposable 390 × 844 Chrome profile and synthetic local timestamps. I also generated a full encrypted export and reopened only a different, partial file.

| Scenario | Overview | Notifications or Settings |
| --- | --- | --- |
| Seven-day interval, eight-day-old export | No reminder | Reminder shown |
| Sixty-day interval, 35-day-old export | Reminder shown | No reminder |
| One-day-old export with no verified file | No reminder | No reminder. Settings says the last file was never verified |
| Full export followed by verification of a partial export | Full export timestamp retained | General verification timestamp updated |

Overview uses a fixed 30 days. Notifications reads the configured interval. Generation records the time after requesting a download. The separate verification timestamp can refer to a legacy, partial or different file. The current labels are individually useful, but they cannot answer “Did I verify this particular full backup?”

Use a shared calculation for Overview, Settings and Notifications. Match a reopened file to the generated encrypted bytes using a local file fingerprint or a versioned backup identifier. Track category coverage, record count, generation date, verification date and changes since that snapshot. Keep partial verification, checkpoint comparison and a successful test restore separate. Legacy timestamps should remain historical until the owner reopens the corresponding file. A file checked previously may have been moved or deleted.

**Suggested copy for the Overview card**

> **Stored in this browser**
> Last full export generated yesterday. Verification pending.
> **Verify downloaded file** · **Move to another device**

**Acceptance** — Test intervals of 7, 14, 30 and 60 days at the boundary, dismissal, snooze, a cancelled download, partial and unrelated files, a wrong passphrase, a changed record and a second tab. Both reminder surfaces should agree on due status. A reminder dismissal must never change backup evidence.

Evidence · [Overview](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/Workspace.tsx#L78-L100), [Notifications](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/modules/Controls.tsx#L119-L121), [export](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/modules/Backup.tsx#L89-L110) and [verification](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/modules/Transfer.tsx#L48-L74).

### 3. Make laptop-to-phone transfers understandable

**Source finding.** A record absent on the destination is classified as an addition. The destination cannot distinguish a new item from one intentionally deleted there. A conflict currently shows an ID or title and timestamps. For two notes with the same title, the owner cannot tell which paragraph changed.

Add a first-use explanation on an empty device with **Start here** and **Import an encrypted backup**. Explain that the hosted gallery is separate. Show a masked comparison of changed fields, with an explicit reveal for sensitive values. Default to keeping local content. For files and images, show type and size instead of raw content.

Design a minimal local deletion history with record ID, kind and deletion time. A previously deleted ID should require a deliberate restore choice. Define retention, cleanup and backup compatibility before shipping it. Older files cannot prove deletion history. Never infer deletion from an absent row in a partial file. For future sync, deletion history must travel with authenticated changes.

**Acceptance** — Start with the same synthetic note on both devices. Edit different fields, then delete one copy. Import the older file twice. Verify no silent resurrection, duplicate or loss of unrelated rows. Keep the current stale-preview rejection and transactional rollback.

Evidence · [record removal and reconciliation](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/database/store.ts#L139-L244) and [conflict UI](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/modules/Transfer.tsx#L270-L294).

### 4. Make losing the laptop survivable

**Documented limit.** If the owner can still sign in on the phone, they can revoke the laptop's hosted session. That leaves existing browser records on the laptop. An encrypted backup can recover the records it contains. The site password alone cannot reconstruct a lost local database. The deployed app has no live MFA or self-service factor recovery.

Keep three operations distinct in the UI and recovery instructions. They are regaining account access, unlocking local data and restoring a backup. The current synthetic tests give a starting point for these decisions.

1. Decide whether the private hostname will change before enrolling origin-bound credentials. Keep the public site script-free.
2. Test a primary sign-in method and independent fallback on the actual laptop and phone. Verify how the owner recovers if one device is lost.
3. Rehearse whole-workspace encryption with representative record counts, large attachments, preferences and optional drafts. Measure peak memory, unlock time, battery impact and required free space on the phone.
4. Require a verified independent backup, staged encrypted copy, content comparison, interrupted-write recovery and a tested rollback before any real migration. Review retirement of old plaintext copies as a separate destructive action.

**Acceptance** — Demonstrate recovery on a fresh physical device without the old laptop. Verify failed unlocks, cross-tab locking, background resume, offline recovery, key rotation and rollback. Record what remains accessible after revocation. No live migration based solely on an emulated phone.

Evidence · [Trust design](https://github.com/ZWLIM11/will-os/blob/69af6c6/docs/V31_TRUST.md) and [isolated browser rehearsal](https://github.com/ZWLIM11/will-os/blob/69af6c6/tests/vault.spec.ts).

### 5. Make gallery retries and repeat restores predictable

**Source finding.** The existing receipt mechanism helps prevent duplicate drafts after a lost response. The recovery filter also skips an original ID when a matching receipt exists. That receipt can remain after the recovered draft is deleted. After the receipt history expires, a duplicate may instead be offered.

Show the owner a result per photo — **Present**, **Previously restored, now missing**, **Ready to restore** or **Needs a catalogue check**. Resolve a receipt to its saved photo ID before skipping. If the photo is missing, offer an explicit new private restore with a fresh operation ID. Keep the same ID for retries of that operation. Preserve the separate public preview and approval.

**Acceptance** — Test lost responses, reload, reordering, a deleted recovered draft, stale revisions and receipt expiry. Opening a backup must make no hosted changes. A repeated retry must not create duplicate photos or publish a draft.

Evidence · [PhotoRecovery.tsx](https://github.com/ZWLIM11/will-os/blob/69af6c6/src/modules/PhotoRecovery.tsx#L34-L56) and [gallery storage](https://github.com/ZWLIM11/will-os/blob/69af6c6/server/gallery.mjs#L109-L167).

## Other improvements worth keeping small

- **Codex on a phone** — Keep project planning and prompt editing available. Show “Run on your paired Windows PC” before connection troubleshooting. Distinguish unavailable companion, blocked permission, sign-in needed, usage limit and unknown turn outcome. For uncertain outcomes, lead with **Check last turn**. Preserve one approval per turn. Do not auto-resend.
- **Overview** — Put today's tasks and a single contextual recovery message above the portfolio card. Show the action that matters now. Keep detailed storage and verification information in Settings.
- **Calendar** — Keep the simulation label. Before connecting Google, confirm whether primary-calendar events alone are useful enough to justify the permission, support and maintenance burden. Keep event titles out of reports and Codex unless separately selected and approved.
- **Accessibility** — Check keyboard navigation, screen reader announcements, large text, long bilingual titles and on-screen keyboard overlap on the actual phone. Use the existing themes and restrained transitions.

## Suggested release sequence

Effort estimates are planning ranges for one developer familiar with the code. They exclude owner testing and external approval time. The first four milestones can use local tools and synthetic fixtures without purchasing services.

| Order | Deliverable | Effort | Dependency and rollback |
| --- | --- | --- | --- |
| A | Protect report drafts and add regression tests | 1–2 days | No schema change. Revert the editor changes independently |
| B | One backup status, matched-file verification and consistent reminders | 2–4 days | Preserve existing readers and timestamps. New metadata must be optional and removable |
| C | Empty-device guidance, field comparisons and a deletion-history prototype | 3–5 days | Keep merge defaults. Disable the prototype independently of normal import |
| D | Gallery recovery states and clearer Codex device messaging | 2–4 days | Preserve receipt compatibility and existing publication approvals. Roll back each UI independently |
| E | Physical-device recovery rehearsal and encryption readiness decision | 3–5 days for initial validation | Requires the actual devices and a reviewed recovery plan. Stay on isolated profiles if any gate fails |

**Defer automatic sync until recovery, conflict handling, account security, data encryption and a storage budget are agreed.** Then test offline edits, replayed uploads, device revocation and deletions with synthetic records. Estimate storage and request costs from measured usage before choosing a service. A paid plan, real account change, production deployment or destructive migration needs separate approval.

## First Codex task

> Work on a local feature branch from the current WILL OS main. Implement V3.2-A only. Reproduce loss of an unsaved Work Journal report when switching periods. Add a shared draft guard for period selection, reviewed weekly drafts, saved-report loading, date changes and clearing. Preserve text and the original date on cancellation or failed save. Keep keyboard focus predictable, support narrow screens, retain English and Chinese headings and preserve linked-source deduplication. Avoid new plaintext persistence. Use synthetic records and add browser regressions for each replacement path. Run lint, types, tests, security checks and builds. Record results and rollback in the project trackers. Commit locally. Leave deployed sites, real accounts and owner data untouched.

## Review scope

I reviewed the V3.1 brief, release source and existing test evidence. I ran the backup reminder, partial verification and unsaved report scenarios in a disposable Chrome profile using the local build. External requests were blocked. No production sign-in, private record inspection, live provider call, physical-device test or security certification was performed. Remaining findings are source-based recommendations. This review made no application changes.
