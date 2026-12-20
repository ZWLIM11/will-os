# Sanctuary 3.3 · Capture, transfers and offline recovery

[Plan](plans/WILL_OS_V3_3_SANCTUARY.md) · [Recovery guide](RECOVERY.md) · [Validation log](../PROGRESS.md)

The Sanctuary changes are ready for branch review. The previous release is V3.2. No service, database version, export format, paid dependency or account setting changes. The public site and Me-Myself are outside this change.

## Final branch verification

The final local run passed 46 unit tests and 92 Chrome tests. Another 31 focused tests passed in Edge. Lint, strict types, source scanning, builds, Cloudflare dry runs and kit generation passed. Local Worker TLS diagnostics persist. No production environment was tested.

The Command Center warns before discarding drafts. A second tab cannot switch a planning editor to execution mode. Missing turn status keeps the submitted text and attachments read-only until resolved. If optional activity logging fails, the task write rolls back too. Retry creates one task. No extra prompt history is stored.

Five regression tests first reproduced partial saves and Undo removing linked entries. Undo now checks links inside the write transaction, including note revisions, journals and recurring tasks. An unreferenced successor is still removable. See [Command Center guidance](CODEX_INTEGRATION.md) and `tests/transaction-safety.spec.ts`.

## Earlier local results through D

The combined rerun passed 46 unit tests, 84 Chrome tests, lint, type checking, source checks, builds and two Cloudflare dry runs. The dedicated offline suites passed five checks each in Chrome and Edge. A simulated missing Codex response initially raced the test setup. The corrected test passed four consecutive repeats. Local Worker TLS diagnostics remain recorded in the progress log. No live operation was tested.

## Review in five minutes

1. In a disposable local profile, open Overview and create a task. Open Expense and check the amount field. Dismiss the unsaved form and decline the discard prompt. Confirm the amount is still present.
2. Edit a report, then use Back. Stay and save a copy. Confirm the copy appears on the original date after reloading. Saved copies are ordinary unencrypted local records.
3. Using a synthetic note and a test export, keep the browser title and the file body. Preview the result. Skip an incoming-only row. Confirm the saved note matches the preview and the skipped row remains absent.
4. In the simulated failure tests, check that the gallery keeps an uncertain item private. Confirm that looking up a missing Codex turn starts no second request for execution.
5. Read the [separate offline exercise](V33_RECOVERY.md). A successful practice run does not certify a personal backup or restore access to an account.

## What to inspect

Open Overview. In the default Personal profile, check today’s tasks, the four capture buttons and the recovery action. Switch profiles to see your selected widgets. Turn on masking before sharing the screen. In Settings, check the exact file date and import history separately. Look for these outcomes in an isolated practice profile.

| Evidence in this browser | Expected action |
| --- | --- |
| Read or comparison in progress | Wait without an empty-state prompt |
| Read failure or malformed evidence | Review recovery |
| Empty, no export history | Import an encrypted backup or start a task |
| Local records and no full export | Create full backup |
| Confirmed addition, deletion or change | Create updated backup, even if the file was checked |
| Download requested, exact file unchecked | Check exported file |
| Legacy history, reloaded workspace or uncertain contents | Compare with file |
| Current match past the scheduled interval | Create full backup |
| Current match within the interval | View recovery details |

The browser stores existing optional file evidence. The new comparison is temporary. Reordering records has no effect. Changing the body of a note or attachment while retaining the ID and timestamp matters. If another tab saves while the comparison runs, the old result cannot certify the new data. Preview writes no workspace rows. A matching file might later be lost or deleted.

## Reproduce locally

Use an isolated checkout with the locked dependencies and Chrome. Run `npm run verify`. The keyboard and accessibility matrix in `tests/overview-access.spec.ts` checks both surfaces at six widths across four themes, including enlarged text. It runs axe at 390 and 1440 px. The visual test uses fictional tasks in a disposable browser. It writes screenshots only when you set a destination. After building, use these commands from the repository in PowerShell.

```powershell
$env:V33_EVIDENCE = "test-results/layout"
npx --no-install playwright test overview-visual.spec.ts
```

Save the images outside Playwright’s results folder before another run. The comparison for this review used the V3.2 code at 8108b4c and the local A build with the same synthetic fixture. Each run produces Overview and Recovery images at 390 × 844 and 1440 × 960. On the laptop, check the position of the recovery column. On the phone, check the order of urgent and quiet states. Repeat with enlarged text, keyboard navigation, four themes and bilingual titles. Inspect the [device review and rollback steps](RECOVERY.md#v33-local-verification) before any release.

## Repeat the browser checks

Run the focused Edge checks after the Chrome suite finishes. Both use the same loopback test ports. Keep the test command separate from the development server.

```powershell
$env:WILL_BROWSER = "edge"
npx --no-install playwright test sanctuary.spec.ts transfer-evidence.spec.ts backup-status.spec.ts daily.spec.ts continuity.spec.ts private.spec.ts
```

Use a fresh shell for the default Chrome checks. The [progress log](../PROGRESS.md) records the tested build, outcomes and any diagnostics. Browser emulation and the offline exercise provide technical evidence only. Neither is a personal recovery record.

## Changed areas

| Area | Files |
| --- | --- |
| Overview and navigation | `src/Workspace.tsx`, `src/overview.css`, `src/modules/Daily.tsx`, `Capture.tsx`, `Controls.tsx`, `RecoverySummary.tsx` |
| Status, guidance and actions | `src/modules/backupStatus.ts`, `Backup.tsx`, `Settings.tsx`, `Transfer.tsx`, `src/app/Session.tsx`, `prefs.ts` |
| Snapshot, comparison and inventory | `src/database/store.ts`, `src/database/recovery.ts` |
| Tests | `tests/sanctuary.spec.ts`, `overview-visual.spec.ts` and existing session, daily, alert, transfer, private and shell tests |
| Editing and navigation | `src/app/edits.ts`, `src/components/Records.tsx`, `src/modules/Journal.tsx`, `src/editor.css`, `tests/editor-safety.spec.ts`, `tests/capture-timing.spec.ts` |
| Review and retry | `src/modules/Comparison.tsx`, `IncomingReview.tsx`, `PhotoBatch.tsx`, `PhotoCheck.tsx`, `PhotoRecovery.tsx`, `CodexRun.tsx`, `src/app/turn.ts` |
| Laptop loss | `scripts/loss-check.mjs`, `tests/lossCheck.ts` and `tests/loss.spec.ts` build and check the offline HTML |
| Offline verification | `tests/vaultBrowser.ts` and `tests/vault.spec.ts` handle blocked cleanup and a failed deletion acknowledgement in the disposable exercise |
| Documentation | Root guides and trackers, both master plan copies, the [documentation index](README.md), plans, recovery, operations and V3 roadmaps |

## A · Validation summary

- The final local run passed lint, strict TypeScript, 46 unit tests, source scanning, all builds, 74 Chrome tests and both Cloudflare dry runs. Focused Edge coverage passed 21 tests.
- The four themes passed the two-screen matrix at 320, 390, 768, 960, 1024 and 1440 px with default and enlarged text. The keyboard checks restored focus for each capture action. The standalone comparison loaded all eight synthetic images.
- The offline exercise initially hung when cleanup failed after channel closure. The fix passed three repeats of the three vault tests. Local HTTPS diagnostics from workerd are recorded in the progress log. No live endpoint was tested.

## B · Capture and editing

The default menu stays in place. To preview the optional phone shortcuts, open Settings → Workspace → Preview bottom navigation on phones. The bar contains Today, Tasks, Search and More. More lists available modules including Settings. Turning off the preference restores the menu. No editor draft policy changed.

The following results are automated Chromium measurements from a disposable, signed-in owner server. Each screen ran ten alternating trials per type using the same fixture. Laptop used Enter for Task, and the touch viewport used taps. The clock starts on Overview and stops after the save status. Interactions exclude text insertion. This measures the browser and test driver, not human entry speed or phone hardware.

| Width and flow | Before median / worst (ms) | After median / worst (ms) | Actions before → after |
| --- | --- | --- | --- |
| 1440 Task | 71.5 / 87 | 72 / 85 | 2 → 2 |
| 1440 Expense | 119 / 164 | 108.5 / 126 | 4 → 3 |
| 390 Task | 95.5 / 107 | 104.5 / 123 | 2 → 2 |
| 390 Expense | 150 / 208 | 117.5 / 151 | 4 → 3 |

All 80 writes across the paired runs finished under 30 seconds, with no retries, losses or duplicates. Expense met the improvement target. Task already took two actions and its median did not improve. Do not claim faster task entry. For a comparable run, build the private bundle and run `npx --no-install playwright test capture-timing.spec.ts --workers=1` separately. No individual timings are retained by the app.

The report editor saves an explicit local copy under the original date. The browser can lose unsaved work when a tab is killed. Keyboard and Back tests do not establish native phone behavior. Roll back the editor and optional bar by restoring the B code to 61188f5 in an isolated checkout. Keep existing records and preferences.

## C · Transfer decisions and retry status

- Keep browser data by default when a conflict appears. Reveal the fields in private. Review the result before committing. Choosing the whole incoming record replaces the per-field choices. The original backup evidence remains about the file you opened.
- File-only rows can represent deleted items. Review the paged list, deselect unwanted items and read the confirmation before continuing. A known deletion needs individual restoration approval. A missing row never removes local data during merge.
- A lost gallery response leaves a pending item. Check the catalogue first. A matched receipt removes a confirmed upload from the queue. When the original operation is absent from a complete window, review and retry the same queued item. Missing history, a newer backup or a revision gap of 200 or more needs manual comparison. Pause if uncertain. Staging a removed copy assigns a new ID. Publication still requires separate approval.
- A lost Codex reply gives a status-only action. A missing ID requires an explicit new-turn decision and a fresh review. The phone editor offers local Save here and manual copy. No real model or provider was used in validation.

Rollback to the B interface at 35b14f4 in an isolated checkout. Keep the compatible receipts and readers. A code rollback cannot undo a completed import, upload or model turn.

## D · Independent laptop loss

[Recovery measurements, local instructions and decision](V33_RECOVERY.md). The Windows test closed the original profile and recovered the practice copy in a clean offline profile three times per viewport and browser. All twelve runs passed. A physical phone and independent storage access are unverified. Hold any migration, enrollment, sync or retirement of plaintext data.

## Remaining gates

A physical phone and native Windows accessibility still need independent checks. Simulated screens cannot establish native picker behavior, keyboard occlusion or actual offline restore readiness. A real recovery rehearsal requires its own authorization. A release also needs separate approval. Steps B through D are listed in the [task register](ROADMAP_V3.md).
