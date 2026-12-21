# V3.6 · Daily reliability and recovery

Start from the V3.5 release record 4577388. Work locally with synthetic records. Follow [the release evidence](../PROGRESS.md). Keep the ordinary backup format, privacy defaults, public sites, four themes and per-turn Codex approval. No new recurring cost. Defer production changes, account enrollment, whole-workspace migration and automatic sync.

## A · Recurring tasks

Reproduction on the previous build gave one row after Edit → Done on a weekly task. Calendar → Complete produced two. An open task now uses the same transaction when completed in the editor, Calendar or Today. The final date and repeat fields determine a newly scheduled occurrence. Only a saved link to an open task can produce the next-date message. Reopening keeps the existing link. Editing an already completed task or creating a historical completed entry does not backfill a series.

Use tests/recurrence.spec.ts and tests/transaction-safety.spec.ts for the three paths, month and year boundaries, stale tabs, duplicate input, failed writes, retry and linked undo. On a disposable profile try a weekly reminder on both routes and confirm the displayed next date. Stop on any missing or duplicate occurrence. Revert this checkpoint to return to the prior code, keeping records intact.

## B · Quick capture

An opted-in Task or Note draft is an unencrypted tab copy. A previously retained copy can survive a reload or a lock. Close, Cancel and Escape list unsaved types and focus Keep editing. Escape again returns to the editor. Only the identified task or note can stay. Keeping an explicitly converted entry retains its new type. Discarding removes its matching copy. When the browser refuses removal the dialog stays open and warns that a copy may remain. An unrelated retained draft is left alone. Expense and Journal have no persisted drafts.

A blank date follows the workspace time zone. The first edit checks again in case background timers were paused. Entered text, parked entries and failed writes keep their date. After midnight use the dated choices to change it deliberately. The spending filter follows the current month until you choose one. Follow current month resumes that behavior.

Use tests/capture-choice.spec.ts, editor-safety.spec.ts, repeat.spec.ts and transaction-safety.spec.ts. In a disposable profile on each real device type ten bilingual tasks and ten MYR expenses with the normal keyboard. Include a converted note, a cancelled discard and an entry across midnight. Use [the timing worksheet](V34_RECOVERY.md). Target nine of ten under 30 seconds per group, zero losses or duplicates, at most 10% first-entry slowdown. Stop on any unexpected recovery, deletion or date change. Revert B to 5352a8d without clearing browser data. No human trials recorded here.

## C · Backup contents and file identity

Reopen an ordinary synthetic full export after adding a record. The top of the preview should identify the missing record count. Create updated backup restores the full category selection and focuses Export. It never downloads automatically. Exact file reopening evidence and the reminder schedule stay separate from this in-memory comparison.

The preview counts records missing from the file, present only in it or differing by timestamp, category or fields. A difference cannot establish which copy is newer. Only a complete comparison against a fresh snapshot can show a match. Another tab changing records invalidates the preview. Discard preview and compare again clears choices and returns focus to the passphrase. A write during export stops the stale download. Older and partial files retain their existing merge rules.

Use tests/backup-status.spec.ts, sanctuary.spec.ts, recovery.spec.ts, overview-access.spec.ts and unit.test.ts. Verify the phone result without opening record previews. Stop if a preview writes workspace rows, preselects incoming records or presents stale contents as matching. Revert C to ad5ebf6 retaining all files. The backup format is unchanged.

## D · Recovery after a browser restart

Run the normal Windows setup with Node 24 and the project's existing dependencies. After npm run build and npm run build:private, run the following checks one browser at a time. The test server uses local ports. Run the generators after browser checks because Playwright clears test-results.

```powershell
npm run test:e2e -- tests/restart.spec.ts tests/private.spec.ts tests/recovery.spec.ts tests/loss.spec.ts
$env:WILL_BROWSER = "edge"
npm run test:e2e -- tests/restart.spec.ts tests/private.spec.ts tests/recovery.spec.ts tests/loss.spec.ts
Remove-Item Env:WILL_BROWSER
npm run rehearsal:v34
npm run rehearsal:v36
```

### What each test proves

- **Ordinary encrypted file** · tests/restart.spec.ts seeds synthetic rows in IndexedDB, exports through Settings, saves a real .will file in an isolated temporary directory and closes the source context. The receiver opens that file from disk. Both pages of the review queue must start unchecked. Preview makes zero workspace writes. Confirmed import makes one write per row. The persistent receiver closes completely. A new browser process opens the same disposable profile and compares all IDs, values, links, timestamps and attachment bytes. Reopening the file must produce zero additional writes. The temporary directory and test profile are removed after the test.
- **Coverage** · tests/ordinary-fixture.ts populates all 36 categories with 39 rows. Agenda includes a completed weekly task and next occurrence. Finance includes a subscription and its payment. Journal includes a linked snapshot and saved report. The fixture includes a bilingual note and revision, a generated 1024 × 768 PNG, PDF archive entries, linked inventory, a Codex planning project and its related records. This checks backup round trips. It does not exercise every editor or the full file size limit.
- **Account access** · tests/private.spec.ts uses a disposable local owner service. Save one synthetic task, close the source and sign in with a fresh isolated browser. The new profile must be empty and offer import. This does not test live Cloudflare account recovery, forgotten passwords or the loss of a physical device.
- **Practice only** · tests/loss.spec.ts exercises the offline practice format including failed and interrupted attempts. This is a separate 1,002-record exercise. Its test preferences and sample draft do not change ordinary export exclusions.

### Phone drill

1. Open test-results/WILL_OS_V36_RECOVERY.html locally in a disposable laptop profile. Check this browser, then create the synthetic practice files once. Keep the practice copy and separate proof independently accessible. Never provide a real password, recovery code or personal backup. Keep the HTML offline.
2. Make the laptop unavailable. In a fresh disposable phone profile, time retrieval including the kit and both files. Test the native picker. Keep the verification in the foreground. Test lock and resume separately. Stop for a blocked viewer, insufficient storage, a failed check or incomplete cleanup. Use the [private fallback instructions](V34_RECOVERY.md) if needed.
3. Record one attempt in the worksheet at the bottom of the kit. Download its Markdown report locally if useful. It contains only predefined outcomes and numeric metrics. Answers are temporary until downloaded. The worksheet cannot establish an independent phone pass. Record blocked viewers separately when scripting is unavailable.
4. Repeat for three independent trials. Keep failures visible. Use [the acceptance table](V35_SANCTUARY.md) and track a separate ordinary synthetic import and independent disposable account check. Sign-in does not restore records. The practice proof cannot open an ordinary .will file.

No physical trials are recorded here. Do not infer battery, screen reader or account readiness from a viewport. Retain all personal copies. Roll back D to 9299430 without changing application storage, the account or existing backup formats. Future sync and local encryption migration need independent acceptance and approval.
