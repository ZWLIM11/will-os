# V3.6 · Daily reliability and recovery

Start from the V3.5 release record 4577388. Work locally with synthetic records. Follow [the release evidence](../PROGRESS.md). Keep the ordinary backup format, privacy defaults, public sites, four themes and per-turn Codex approval. No new recurring cost. Defer production changes, account enrollment, whole-workspace migration and automatic sync.

## A · Recurring tasks

Reproduction on the previous build gave one row after Edit → Done on a weekly task. Calendar → Complete produced two. An open task now uses the same transaction when completed in the editor, Calendar or Today. The final date and repeat fields determine a newly scheduled occurrence. Only a saved link to an open task can produce the next-date message. Reopening keeps the existing link. Editing an already completed task or creating a historical completed entry does not backfill a series.

Use tests/recurrence.spec.ts and tests/transaction-safety.spec.ts for the three paths, month and year boundaries, stale tabs, duplicate input, failed writes, retry and linked undo. On a disposable profile try a weekly reminder on both routes and confirm the displayed next date. Stop on any missing or duplicate occurrence. Revert this checkpoint to return to the prior code, keeping records intact.

## Remaining scope

- B · Give explicit keep, discard and cancel choices for tab drafts. Refresh untouched date defaults while protecting typed or manually dated entries. Preserve retries.
- C · Show the result of comparing current contents alongside file identity. Keep previews read-only with no automatic inclusion.
- D · Exercise persistent-profile restart and independent retrieval separately. Retain the [physical phone worksheet](V35_SANCTUARY.md) and disclose any unattempted trials.
