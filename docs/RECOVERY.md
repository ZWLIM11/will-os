# Recovery runbook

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
3. Use merge for ordinary transfers. Review categories and individual conflicts. Keep local by default. Duplicate IDs are never cloned. A merge can bring back deleted records. Import referenced categories together. Missing optional photos, receipts, successor tasks or subscriptions produce warnings and retain the source ID. Resolve invalid required references on the source before retrying. A fresh preview is required after concurrent changes.
4. Only a version 2 file declaring every category offers replacement. Inspect removal counts, download the current encrypted checkpoint and reopen it for content comparison. Type REPLACE and confirm the operation only with authorization. The separate erase control is intentionally destructive. It is never part of transfer.
5. The transaction compares current content against preview, writes and checks exact IDs, values, timestamps and counts before commit. Quota failure or interruption aborts the transaction. If the browser closes around commit, reopen and compare inventory to the checkpoint before retrying. No plaintext staging files. Last recovery records successful application, not a full device recovery guarantee.

## Compatibility and rollback

The legacy v1 reader and existing key derivation are unchanged. Random 16-byte salt, 12-byte IV, PBKDF2 SHA-256 at 600,000 iterations and AES-256-GCM. The authenticated JSON contains version, created and rows. Version 2 adds coverage. Clear JSON is limited to 50,000,000 bytes and 30,000 rows. The old app rejects v2. Keep a v1 copy before rolling the application back. No IndexedDB schema migration or origin move occurs. Roll back the app independently of data. Use the tested current reader on a disposable profile to verify the pre-change checkpoint, then merge or deliberately replace using the current reader. Never rely on a code revert to reverse a write.

## PhotoLibrary recovery design · pending

Keep original files outside the service. Only processed JPEGs, thumbs and permitted metadata can be recovered. An owner-only recent-verification action should freeze a catalogue revision, download encrypted chunks in bounded sequence and authenticate a versioned manifest containing IDs, order, review state, metadata, sizes and SHA-256 digests. Never expose drafts on the visitor feed. Stop on revision change. Check available space first, as 100 items can exceed the local record file limit.

For a future restore validate authorization, manifest, per-image structure, checksums, capacity and collisions in disposable PhotoLibrary storage. Preview additions and skipped conflicts. Preserve stable IDs where safe, never overwrite unrelated items. Stage as private drafts and require fresh review and separate publication approval. Preserve the old catalogue for rollback. Rehearse missing chunks, altered images, forced interruption, stale revision and duplicate retries, then confirm draft URLs stay private and old published IDs still work. No real gallery migration, export endpoint, paid storage or automatic republication is authorized.

## Journal extensions

Agenda completedOn is the chosen local calendar day. Legacy completions fall back to the due date. Linked journal entries store optional sourceIds and sourceTimes as matching lists, and retain approved text after source deletion. Missing sources are advisory. Daily, Monday–Sunday and calendar month reports use journal dates. Saved report copies are journal records excluded from recompilation. Old readers may include saved reports in their aggregations. Keep a verified current backup and use the current reader when recovering. No schema migration.
