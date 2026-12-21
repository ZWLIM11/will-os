# V3.6 · Daily reliability and recovery

Start from the V3.5 release record 4577388. Work locally with synthetic records. Follow [the release evidence](../PROGRESS.md). Keep the ordinary backup format, privacy defaults, public sites, four themes and per-turn Codex approval. No new recurring cost. Defer production changes, account enrollment, whole-workspace migration and automatic sync.

## A · Recurring tasks

Reproduction on the previous build gave one row after Edit → Done on a weekly task. Calendar → Complete produced two. An open task now uses the same transaction when completed in the editor, Calendar or Today. The final date and repeat fields determine a newly scheduled occurrence. Only a saved link to an open task can produce the next-date message. Reopening keeps the existing link. Editing an already completed task or creating a historical completed entry does not backfill a series.

Use tests/recurrence.spec.ts and tests/transaction-safety.spec.ts for the three paths, month and year boundaries, stale tabs, duplicate input, failed writes, retry and linked undo. On a disposable profile try a weekly reminder on both routes and confirm the displayed next date. Stop on any missing or duplicate occurrence. Revert this checkpoint to return to the prior code, keeping records intact.

## B · Quick capture

An opted-in Task or Note draft is an unencrypted tab copy. A previously retained copy can survive a reload or a lock. Close, Cancel and Escape list unsaved types and focus Keep editing. Escape again returns to the editor. Only the identified task or note can stay. Keeping an explicitly converted entry retains its new type. Discarding removes its matching copy. When the browser refuses removal the dialog stays open and warns that a copy may remain. An unrelated retained draft is left alone. Expense and Journal have no persisted drafts.

A blank date follows the workspace time zone. The first edit checks again in case background timers were paused. Entered text, parked entries and failed writes keep their date. After midnight use the dated choices to change it deliberately. The spending filter follows the current month until you choose one. Follow current month resumes that behavior.

Use tests/capture-choice.spec.ts, editor-safety.spec.ts, repeat.spec.ts and transaction-safety.spec.ts. In a disposable profile on each real device type ten bilingual tasks and ten MYR expenses with the normal keyboard. Include a converted note, a cancelled discard and an entry across midnight. Use [the timing worksheet](V34_RECOVERY.md). Target nine of ten under 30 seconds per group, zero losses or duplicates, at most 10% first-entry slowdown. Stop on any unexpected recovery, deletion or date change. Revert B to 5352a8d without clearing browser data. No human trials recorded here.

## Remaining scope

- C · Show the result of comparing current contents alongside file identity. Keep previews read-only with no automatic inclusion.
- D · Exercise persistent-profile restart and independent retrieval separately. Retain the [physical phone worksheet](V35_SANCTUARY.md) and disclose any unattempted trials.
