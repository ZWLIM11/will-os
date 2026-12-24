# Device sync

1. Open the same hosted Sanctuary account on the Windows laptop and iPhone.
2. In **Settings → Device sync** on the first device, select **Generate sync code**. Save the full code privately in your password manager. Choose **Connect this device** and wait for **Up to date**.
3. In Settings on the other device, paste that code and choose **Connect this device**. The first connection combines records with different IDs. For simultaneous changes to the same record, review both versions and select the one you want to keep.

Sync checks when the open workspace returns to the foreground, when the device reconnects, shortly after a saved edit and about every 45 seconds while visible. **Sync now** triggers a check immediately. If a device is offline, its edits stay in its browser. An update concurrent with deletion requires a decision. The cloud copy tracks the current collection. Devices use their last shared revision to recognize changes and deletions. A browser with no sync history treats its existing records as new during the first merge. Keep encrypted backups before importing old records into a fresh browser.

## Coverage and storage

- Sync includes structured workspace records such as tasks, notes, journal entries, finances and projects. The encrypted snapshot has a 1 MiB limit. Files from the document, receipt and photo libraries, gallery originals, tab drafts, app preferences, provider sessions and credentials remain in their existing stores.
- WILL OS generates the code on the first device from 32 random bytes. The code is the encryption key. It remains private and the browser stores a non-exportable key so it can resume automatically. The Worker serves one owner-authenticated encrypted snapshot and sees its size and revision. AES-GCM binds the revision and format to the ciphertext. Writes compare revisions before replacing the snapshot.
- The app keeps its existing local IndexedDB records. Browser profile access can expose local records. Sync is independent of encrypted backup and does not replace it. Keep the sync code separately from your backup passphrase.
- Disconnecting removes the saved key in that browser and stops sync there. Local records, revision history for rejoining, and the encrypted cloud copy stay available. The app currently has no cloud reset or key rotation controls. Use a trusted browser and use account session revocation if you lose a device.
- Both devices need an internet connection and an active session to exchange changes. iPhone Home Screen and Safari can have separate storage. Pair the Home Screen app if that is where you use WILL OS.
