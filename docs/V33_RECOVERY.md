# Sanctuary 3.3 · Independent recovery decision

**Hold migration, enrollment, sync and retirement of plaintext copies.** Local synthetic recovery passed on Windows. Physical phone recovery, native accessibility and independent custody of the two files still need verification. This exercise does not provide a live vault or account recovery service.

[Recovery runbook](RECOVERY.md) · [Trust decisions](V31_TRUST.md) · [Earlier checklist](V32_READINESS.md) · [Review summary](V33_REVIEW.md)

## What was tested

The test closed the original practice profile before opening the encrypted copy in each fresh offline browser profile. It carried only the downloadable practice bytes and a separate randomly generated practice proof across that boundary. Both were held by one local test runner. That simulates laptop loss at the browser level. It cannot establish whether a second physical device can retrieve the files.

The receiving browser recreated the expected synthetic fixture independently. The comparison checked all 1,002 records, including every note field, the encoded bytes of a 2 MiB attachment fixture, two journal references and their timestamps. It also checked the time zone, theme and sample draft. The file is a test envelope restricted to the deterministic fixture. Production .will and .willphotos readers are unchanged. Normal exports still exclude user preferences and drafts.

| Windows browser | Viewport | Runs | Total median / slowest | Unlock median / slowest |
| --- | --- | --- | --- | --- |
| Chrome 159.0.8154.108 | 1440 × 960 | 3 / 3 | 947 / 988 ms | 100 / 102 ms |
| Chrome 159.0.8154.108 | 390 × 844 touch emulation | 3 / 3 | 931 / 981 ms | 97 / 100 ms |
| Edge 159.0.4402.72 | 1440 × 960 | 3 / 3 | 959 / 964 ms | 100 / 101 ms |
| Edge 159.0.4402.72 | 390 × 844 touch emulation | 3 / 3 | 959 / 962 ms | 101 / 102 ms |
| Physical phone | Unknown | 0 / 3 | Unknown | Unknown |

These are the dedicated single-worker runs on Windows 10.0.26300. Total time covers the recovery sequence including negative checks, rollback, verification and cleanup. It excludes preparation, manual transfer and opening the file picker. The attachment tests bytes, not PDF rendering. The separately generated record-only checkpoint also passed readback. No personal recovery claim follows.

- The practice file was 3,771,452 bytes. Before and after staging, estimated browser quota remaining was 10,737,418,240 bytes. The estimate did not resolve the small change. Temporary high-water use is unknown. Drive C reported about 172.4 GiB free around these runs.
- The largest sampled JS heap was 109,000,000 bytes. Browser samples may be rounded and miss transient allocations. Peak process memory and safe minimum headroom are unknown.
- Windows reported 97% battery on external power both before and after each suite. Battery cost while unplugged is unknown.
- The app bundle check excludes the synthetic harness, proof and practice copy. Browser tests blocked networking, checked cleanup and recorded no external requests. The recovery UI passed automated accessibility scans and enlarged-text width checks. These tests do not simulate native assistive technology.

## Failure paths and independence

The receiver refused a wrong practice proof, a truncated copy, an unrelated file extension and a repeated import. A simulated switch away during recovery ended the check without a pass. The kit clears both file controls when it starts. Use a fresh practice profile to retry. The first import was aborted. A clean retry committed. Interrupted key rotation left the prior generation readable. The separate vault tests exercised peer-tab lock, simulated page hide, inactivity, stale rotation, a lock during unlock and successful rotation. An old independent copy still opens with its old proof. Protect all copies separately. The cleanup regression also checks failure reporting.

Account recovery is a different exercise. The policy tests simulate verified factors, rejected proofs, one-time consumption, replacement and session invalidation. They do not enroll an authenticator. The local owner-session tests use disposable credentials. A recovered account alone cannot supply a missing encrypted copy or decrypt it. The vault exercise can run without an account.

## Reproduce in isolation

For V3.4, select **Check this browser** before creating or receiving files. See the [diagnostic and fallback guide](V34_RECOVERY.md). The historical measurements above predate this step.

1. Run `npm run rehearsal:v33` after the browser tests. Playwright refreshes its output directory on each test run. The standalone file is `test-results/WILL_OS_V33_RECOVERY.html`. Keep it local. Never host it publicly or select real backups.
2. Open the HTML in a disposable browser profile. Select **Create practice files**. Save the encrypted practice copy and separate practice proof in independent test locations. Use synthetic material only. Never send either file to a chat, issue tracker or repository.
3. Close the original profile. On the second device, open the HTML offline in a new disposable profile. Choose each practice file from its independent location. Select **Run recovery check**. Record only measurements and results. If local HTML cannot run, mark that browser blocked. Do not upload the kit as a workaround.
4. Repeat three times with a fresh receiving profile. Check native file pickers, real screen readers, zoom, focus, touch keyboard, background and resume behavior. Check the [physical checklist](V32_READINESS.md#physical-acceptance-still-required) for the separate account and editor steps.
5. For automated checks, build the project and run `npx --no-install playwright test loss.spec.ts vault.spec.ts --workers=1`. Set WILL_BROWSER to edge in a new PowerShell session for Edge. No practice files need to leave the machine.

| Physical evidence to record | Trial 1 | Trial 2 | Trial 3 |
| --- | --- | --- | --- |
| Device, OS, browser, keyboard and screen reader | Pending | Pending | Pending |
| Access to independent files with laptop unavailable | Pending | Pending | Pending |
| Elapsed / unlock ms, storage headroom, peak memory and battery | Pending | Pending | Pending |
| Wrong proof, rollback, lock and resume | Pending | Pending | Pending |
| Fields, attachment, references, preferences and draft | Pending | Pending | Pending |

**Rollback** — Close the disposable profiles. The tool removes its random practice database on successful completion. On interruption, isolate the test profile. The generated HTML, practice files and test profile may be discarded independently under the normal cleanup policy. Never clear the real origin. Returning the code to 5c7b53f removes the D harness without changing any record format. The hosted site, existing hostname and account configuration are unchanged.

**Next decision** — Keep the physical and independent-custody gates open. Decide the hostname before binding any factor. Recovery design, real enrollment, migration, release and retirement of old plaintext each require separate authorization.
