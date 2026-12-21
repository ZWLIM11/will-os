# Recovery runbook

See [V3.6 backup comparison and restart checks](V36_SANCTUARY.md) for file coverage, disposable receiver verification and the optional offline trial report.

See [V3.5 ordinary recovery](V35_SANCTUARY.md) for the independent receiver test, physical trials and account access boundaries.

See [V3.4 device loss and offline diagnostics](V34_RECOVERY.md) before practicing recovery.

See the [offline practice guide](V33_RECOVERY.md) for the separate synthetic exercise and hold decision.

## Coverage and privacy

One Dexie database, will-local-demo, schema 1, table rows indexed by id, kind and updated. Records contain a UUID, ISO update time, kind and string fields including title and date. Source of truth is src/database/store.ts and validation.ts. Browser storage is unencrypted and origin-specific. Clearing the site can remove all of it. Login on another device authenticates access only. Keep encrypted files separately and keep the passphrase in a separate safe place.

All 36 selectable kinds, with relationships where present

- Life — agenda (successor occurrence), finance (expense to subscription), fitness, market, media, inventory (optional photo and receipt links), place, trip, wardrobe.
- Work and knowledge — workflow, template, journal, note, revision (source note), card, skill, project, learning, snippet, bookmark, quick.
- Archive — receipt, photo, paper and document include the stored data URL. Also memory and decision. Preserve originals separately.
- Assistant — agent, conversation and prompt. No provider history or live transcripts.
- Development — codexProject (UUID or starter key), codexDoc, codexPrompt, codexRelease, codexTask and codexAudit. Project-scoped rows reference a starter key or project UUID. Restoring plans grants no execution permissions.

Excluded from the file

- will.* localStorage settings, layout, masking, notifications and recovery timestamps. The optional task/note draft and session return route live in sessionStorage. No cookie, provider grant, companion credential or PC configuration is copied. Reinstall and pair the companion separately. Hosted OwnerAccount holds enrollment and sessions.
- Studio source data and in-memory previews, temporary drafts, downloaded files, public portfolio storage and the separate PhotoLibrary service. The demo-only offline shell cache contains application resources. Protected pages remain no-store.

## Operation

1. Settings → Recovery center. Review the local counts. For a complete image retain all categories including empty ones. Generate an encrypted file with a unique passphrase of 12 or more characters. Generation does not prove that a download finished.
2. Open the downloaded file under Merge from another device with the same passphrase. Verify version, creation time and coverage. File verification checks authenticated decryption and schema. It does not prove provenance or completeness of user-supplied data. Review relationship warnings and discard the preview if only checking the file.
3. Use merge for ordinary transfers. Review categories and individual conflicts. Keep local by default. Duplicate IDs are never cloned. A merge can bring back records absent from the optional local deletion history. See the V3.2 transfer prototype below. Import referenced categories together. Missing optional photos, receipts, successor tasks or subscriptions produce warnings and retain the source ID. Resolve invalid required references on the source before retrying. A fresh preview is required after concurrent changes.
4. Only a version 2 file declaring every category offers replacement. Inspect removal counts, download the current encrypted checkpoint and reopen it for content comparison. Type REPLACE and confirm the operation only with authorization. The separate erase control is intentionally destructive. It is never part of transfer.
5. The transaction compares current content against preview, writes and checks exact IDs, values, timestamps and counts before commit. Quota failure or interruption aborts the transaction. If the browser closes around commit, reopen and compare inventory to the checkpoint before retrying. No plaintext staging files. Last recovery records successful application, not a full device recovery guarantee.

## Compatibility and rollback

The legacy v1 reader and existing key derivation are unchanged. Random 16-byte salt, 12-byte IV, PBKDF2 SHA-256 at 600,000 iterations and AES-256-GCM. The authenticated JSON contains version, created and rows. Version 2 adds coverage. Clear JSON is limited to 50,000,000 bytes and 30,000 rows. Only builds predating the v2 reader need a v1 copy. The V3.2 rollback target already supports v2 files. No IndexedDB schema migration or origin move occurs. Roll back the app independently of data. Use the tested current reader on a disposable profile to verify the pre-change checkpoint, then merge or deliberately replace using the current reader. Never rely on a code revert to reverse a write.

## PhotoLibrary recovery · separate encrypted files

Use the hosted owner's gallery manager. Open **Prepare a batch or publish drafts** and **Back up or recover photos**. Keep originals separately. The encrypted gallery file contains only processed JPEGs and thumbs, descriptions, order positions, IDs and the publication state at export. The local workspace file excludes this service. Neither file restores owner accounts, login sessions or the Windows companion.

1. Select up to ten copies and set a separate passphrase of at least 12 characters. Allow 17 MB free per file, keep files and passphrases separately, and verify downloads. Repeat for larger collections. There is no cross-file snapshot. Avoid concurrent edits. The UI asks for current owner verification, then reads the ordinary authenticated owner endpoints sequentially. These endpoints still serve the signed-in editor and are not a separate step-up-protected API. If the catalogue changes during collection, refresh and start again.
2. Open each .willphotos file with its passphrase while the local review queue is empty. Verification authenticates the whole file and checks structure, bounds, order, IDs, lengths, SHA-256 hashes, JPEG structure and image decoding. Opening a file never uploads. Compare counts and inspect thumbnails. A matching original ID or an existing photo linked by a receipt counts as Present even when fields have changed. A deleted target requires Stage new private copy. A gap of 200 revisions or a newer backup requires a catalogue check and manual comparison. Check the live catalogue before continuing. There is no content-based deduplication.
3. Review missing entries in the queue. Reorder or remove items, or clear the queue to cancel. Choose each draft to upload. The service appends new private copies with new URLs and enforces a 100-item capacity. Old positions and publication states are shown for reference. No existing entry is overwritten. Publish separately after full preview. A new URL cannot restore an old public link.
4. For an interrupted upload choose **Check catalogue** before retrying. The owner catalogue keeps the most recent 200 draft operation IDs and resulting photo IDs. New recoveries keep the former photo ID separately from a fresh operation ID. Retries of a queued draft keep the same operation ID. Older two-field receipts still resolve to their saved photo. Beyond it, compare manually to avoid duplicates. If uncertain, keep the file and pause. Clearing the local queue or reverting code cannot undo completed uploads. Inspect private drafts before deciding to remove them. Public copies cannot be recalled from visitors.

The file uses the same KDF, salt, IV and GCM envelope as local backups, with authenticated additional data WILL-PhotoLibrary/1. Plaintext is a four-byte big-endian manifest length, a strict UTF-8 JSON manifest up to 100,000 bytes, then each image and thumbnail in manifest order. The encrypted file is limited to 16,000,048 bytes. No new endpoint, permanent migration or storage service is required. For rollback to the previous app keep the current reader available. Existing hosted rows remain compatible.

## Journal extensions

Agenda completedOn is the chosen local calendar day. Legacy completions fall back to the due date. Linked journal entries store optional sourceIds and sourceTimes as matching lists, and retain approved text after source deletion. Missing sources are advisory. Daily, Monday–Sunday and calendar month reports use journal dates. Saved report copies are journal records excluded from recompilation. Old readers may include saved reports in their aggregations. Keep a verified current backup and use the current reader when recovering. No schema migration.

See [the V3.2 recovery decision](V32_READINESS.md) for device loss, the offline benchmark and outstanding physical acceptance.

## V3.3 local verification

Open **Overview → This browser only** or **Settings → Recovery**. Local workspace records are unencrypted. Automatic sync is off. Signing in on a second device cannot tell you how many records were on a missing laptop. Use device controls (`#devices`) to revoke hosted access. This leaves local copies on that device intact.

1. Wait for the browser read. A read error calls for review. An empty browser with no export offers import or a fresh start. A nonempty one without an export offers creation. In Settings use `#export` for a new full backup. Keep the file and its passphrase safe separately. A download request cannot confirm a saved file.
2. In `#transfer` reopen the actual encrypted file. Preview validates and compares without importing records. Cancel before confirming any import. A SHA-256 match identifies the tracked file. If no fingerprint exists, only a complete eligible file matching the current snapshot can establish one. A partial, legacy or different older file, a replacement checkpoint and a gallery archive stay separate.
3. A count or ID/time digest difference is evidence of change. Equal metadata leaves content unconfirmed. A current comparison checks every record, including attachment bytes, regardless of row order. Confirmed differences take priority over a past check, even after deleting the last record. Create an updated export in that case.
4. A fresh match lasts only in this workspace session. After reload, peer writes or baseline changes, compare again if needed. An overdue match offers creation. With uncertain content, compare first. File creation, reopening, due date, last import and restore practice appear separately under `#recovery`. Import and preview cannot prove an independent restore.
5. Choose 7, 14, 30 or 60 days. Times use the configured zone, initially Asia/Kuala_Lumpur. Snooze lasts until local midnight. Dismissal applies to the reminder key. Disabling reminders keeps the status available. Clearing browser preferences loses optional evidence such as file fingerprints, version digests and dates.

**Device review** — In isolated test profiles on a Windows laptop and a physical phone, use synthetic records. Check capture, masking, keyboard focus, screen reader announcements, enlarged text, saving and reopening files, task switching and offline recovery. Rehearse a restore in a separate empty profile. Keep original photos separately. Never erase the source profile as a test.

**Rollback** — Stop changes and retain all backups. Run the previous V3.2 build from 8ec1910 in a separate local checkout and disposable profile. No schema or file conversion is needed. Its ID/time checks can miss edits, so independently verify contents before relying on a file. Never clear site data to roll back the interface.

## V3.3 Undo and retries

When Undo finds a new journal, revision or task link, it leaves the original entry and dependent rows intact. Review the records before deciding whether to edit anything. Changing the timestamp is unnecessary. The check also compares the full saved row. An aborted Undo records no deletion. When optional Codex activity logging is enabled, the entry and audit record now save together. A failed write leaves the draft available for a deliberate retry.

## V3.4 reviewed transfers

On an empty browser, Start here opens quick capture. Import an encrypted backup opens a read-only preview until confirmation. Keep local versions by default. Reveal values only in private. A changed attachment shows its type and size. Whole-record selection defaults to this browser. For a note, expand Reveal changed values and select individual backup title or body fields to combine. Check the resulting note. Combined notes preserve local metadata and get a fresh update time. Selecting the entire incoming record replaces that field choice. Other types stay on whole-record review. Without shared ancestry WILL OS cannot attribute individual edits to a device.

Review file-only records before committing. File-only records start unchecked. Select only the records you want. The bulk action covers all pages in the chosen categories. Merge decisions survive a round trip through replacement mode for this preview. Replacement approvals and the verified checkpoint must be renewed on a mode change. If the reviewed data or deletion evidence changes, reopen the file. The confirmation calls out uncertain deletion history. A matching unexpired deletion marker defaults to keeping the record deleted. A full replacement uses the complete file, requires separate approval for each flagged restoration, and retains the checkpoint and REPLACE safeguards. Rollback of the interface cannot undo an import. Keep an independent verified checkpoint.

In Settings, expand Merge from another device and enable Remember deletions before removing records. This experimental browser preference is off by default. It retains up to 500 IDs, kinds and deletion times for 90 days. Expired entries are ignored and pruned on opening Settings or recording a deletion. Turning it off or erasing local records clears it. It records committed individual deletions, associated note revisions and capture or recurrence undo. Full replacement and automatic revision pruning are excluded. It cannot reconstruct past deletions or travel with a backup. Older and partial files follow the same review rules. Merge never interprets absence as a request to delete.

Restoring a flagged ID requires a checkbox, even during a full replacement. Existing live records take precedence over markers. Reopen a preview after a concurrent change. Markers are best effort after database commit. A crash, concurrent preference write, cleared browser or quota error may leave gaps. Keep independent backups. Any future sync needs authenticated deletion records and conflict rules before enablement.
