# WILL OS V3.2 recovery decision

**Hold live vault migration, new sign-in factors and automatic sync.** Retain the existing hostname and the script-free public site. Revisit a dedicated private hostname before any origin-bound credential enrollment. Preserve the existing OwnerAccount and PhotoLibrary bindings. A host move would need its own recovery rehearsal and rollback.

## What a lost laptop means today

| Action | What it does | What remains |
| --- | --- | --- |
| Sign in on another trusted device | Restores access to the hosted account and gallery | The new browser has its own local records |
| Revoke the laptop in Session & Devices | Ends that hosted session | Existing browser records, downloads and copied files stay on the laptop |
| Open a verified .will file | Previews covered records and changes before import | Unsaved work, preferences, gallery and excluded categories need separate handling |
| Review a .willphotos backup | Stages processed photos locally for private upload | Originals and previous public URLs are outside the backup |

There is no deployed local vault password or self-service second-factor recovery. Keep independent encrypted backups and original photos. A site password cannot reconstruct a missing local database. Never submit a password or recovery code in chat.

## Reproducible offline exercise

Run `npm run rehearsal:v32` in the repository. Open `test-results/WILL_OS_V32_DEVICE_CHECK.html` as a local file in a disposable browser profile. The file is outside the app build. Use a browser that permits scripts, Web Crypto, BroadcastChannel and IndexedDB for local files. If a phone viewer prevents execution, record the result as blocked. Keep these files off public hosting.

Select **Run offline check**. Keep the page foregrounded. It generates 1,000 synthetic bilingual notes, a 2 MiB attachment fixture, preferences and a sample optional draft. It verifies a record-only encrypted backup, stages an isolated encrypted copy, refuses a wrong unlock, compares recovered data including preferences and draft, interrupts rotation and reopens the prior generation. It removes its own random temporary database on success. If interrupted, discard the disposable profile. No real files, passwords, sign-in or API calls are required.

The timing covers a synthetic workload. The attachment tests storage volume and does not check PDF rendering. The JS heap sample misses transient allocations and native memory. Ciphertext bytes exclude browser database overhead, backups, plaintext copies and space for rollback. The exercise cannot establish a minimum memory or disk requirement. See the separate two-profile and account tests in `tests/vault.spec.ts`, `tests/trust.test.ts` and `tests/connected.spec.ts`.

## Physical acceptance still required

1. Record Windows and phone OS, browser, device model, available space and battery state. Use disposable profiles. Run three times on each device. Record median and worst unlock and staging times, temporary storage high-water mark, process peak memory, battery change and failures. Stop if the browser evicts the profile, hangs or runs out of space.
2. Rehearse the existing password sign-in and session revocation on a disposable account in a controlled test environment. Once the hostname and factor design are separately approved, verify independent fallback without the laptop, reject a reused recovery proof, verify replacement credentials and confirm previous sessions end. Preserve a tested rollback. Never include credentials in results.
3. On a clean second device without the original laptop, test the separate offline recovery method with a synthetic copy. Compare all fields, attachments, preferences, draft and links. Confirm lock on backgrounding, resume, inactivity and another tab. Simulate an interrupted write and key rotation, reopen the intact generation and document which old copies still open with old keys.
4. Check real keyboard, touch, large text, bilingual headings and screen reader announcements. Cover report cancellation and failed save, transfer reveal and selection, phone planning, gallery retry and recovery status. Verify the on-screen keyboard never hides the focused control or the only way out.
5. Before any real migration require an independently verified backup, a verified preferences and draft recovery path, measured staging and rollback headroom, content comparison, interrupted-write recovery, owner approval and a tested return to the prior version. Retiring previous plaintext copies is a separate destructive decision. Keep sync disabled pending authenticated conflict and deletion handling, offline and replay tests, revocation and a cost ceiling.

Calendar remains a simulation. Decide whether reading the primary calendar alone is useful before requesting any Google permissions. Keep event titles outside reports and Codex unless the owner explicitly selects and approves them.

## Scope of the local evidence

Only synthetic records and mock providers were used. On Windows the Chrome rehearsal staged and verified the test workload in 499 ms and reopened it with an independent offline key in 100 ms in one run. In Edge the same exercise took 493 ms to stage and verify and 100 ms to reopen. Both runs used disposable Windows profiles. The encrypted payload, IV and key envelopes totaled 3,682,704 bytes. Timing varies by workload and hardware. The 10,000,000-byte JavaScript heap sample appears quantized and is unsuitable for capacity planning. The phone-size viewport used a desktop engine. It cannot establish real device performance or recovery readiness.

The local browser tests cover a fresh profile on another isolated origin, wrong and offline unlocks, peer locking, idle timeout, a simulated page-hide event, failed rotation, successful rotation and the continued readability of an independent older copy with its old key. They also exercise keyboard focus and automated accessibility checks at enlarged text in a reduced viewport. Native assistive technology, physical device loss and power interruption remain unverified. The only live recovery path assumed here is the existing manual export workflow.
