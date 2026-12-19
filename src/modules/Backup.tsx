import { key } from "../database/deletion";
import {
  describe,
  generated,
  useChanged,
  useBackupStatus,
  useClock,
  fullCoverage,
} from "./backupStatus";
import { useFresh } from "../app/Session";
import { useState, useEffect } from "react";
import { useRows, download, applyRecovery, kinds } from "../database/store";
import { seal } from "../database/crypto";
import { usePref, set } from "../app/prefs";
import { Transfer } from "./Transfer";
export function Backup() {
  const verify = useFresh();
  const rows = useRows(),
    [chosen, choose] = useState([...kinds]),
    [pwd, change] = useState(""),
    [msg, report] = useState(""),
    [quota, show] = useState("");
  const status = useBackupStatus(useClock()),
    changed = useChanged(rows, status.info?.signature),
    historical = usePref("fileVerified"),
    other = usePref("otherVerification"),
    checkpoint = usePref("checkpointVerified"),
    legacy = usePref("fullBackup"),
    recovered = usePref("recovered", "Never");
  const last = usePref("backup", "Never");
  useEffect(() => {
    navigator.storage
      ?.estimate()
      .then((s) =>
        show(
          Math.round((s.usage || 0) / 1e6) +
            " / " +
            Math.round((s.quota || 0) / 1e6) +
            " MB",
        ),
      );
  }, [rows.length]);
  return (
    <section id="recovery">
      <h2>Recovery center</h2>
      <details>
        <summary>Lost a device or moving to a new one?</summary>
        <h3>Account access</h3>
        <p>
          Sign in on a trusted device. In Session &amp; Devices, revoke a lost
          device if listed. This stops its hosted session. Records already
          stored there remain readable.
        </p>
        <h3>Local records</h3>
        <p>
          This browser stores records without a separate vault lock. Your site
          password cannot recover a missing database. Keep your device locked
          when away.
        </p>
        <h3>Restore a backup</h3>
        <p>
          Open your encrypted file in the transfer section below with its
          separate passphrase. Check the date, categories and changes before
          confirming. Recover gallery drafts separately in Gallery.
        </p>
      </details>
      <h3>Local inventory · {rows.length} records</h3>
      <p>
        IndexedDB · unencrypted · {quota}. Browser clearing can erase your work.
        Signing in elsewhere does not copy these records. Last export generated
        · {last}
      </p>
      <p>
        <strong>{status.title}</strong>
        <br />
        {status.info ? (
          <>
            {status.info.records} records · {fullCoverage} categories ·
            Generated {status.info.created}
            <br />
            {status.verified && (
              <>
                Matching file checked {status.verified}
                <br />
              </>
            )}
            {changed}
          </>
        ) : (
          legacy && (
            <>
              Previous export · {legacy}. Reopen your complete file to check it.
            </>
          )
        )}
      </p>
      <p>Last successful import · {recovered}</p>
      <p>
        {other && (
          <>
            Other file checked · {other}
            <br />
          </>
        )}
        {checkpoint && (
          <>
            Replacement checkpoint checked · {checkpoint}
            <br />
          </>
        )}
        {historical && (
          <>
            Earlier check without file identity · {historical}
            <br />
          </>
        )}
        Checking a file does not test a full restore or guarantee the file is
        still available.
      </p>
      <p>
        Keep a verified encrypted copy and your original photos separately.
        Excludes hosted gallery photos and drafts, account secrets, device
        preferences, unsaved drafts, source spreadsheets and live Codex
        sessions. Local archive files and saved Codex planning records are
        included when selected. Limit 30,000 records and 50 MB before
        encryption.
      </p>
      <button
        onClick={async () =>
          report(
            (await navigator.storage?.persist())
              ? "Persistence granted"
              : "Persistence unavailable",
          )
        }
      >
        Request persistent storage
      </button>
      <div className="grid">
        {kinds.map((k) => (
          <label key={k} className="row">
            <input
              type="checkbox"
              checked={chosen.includes(k)}
              onChange={(e) =>
                choose(
                  e.target.checked
                    ? [...chosen, k]
                    : chosen.filter((c) => c !== k),
                )
              }
            />
            {k} ({rows.filter((r) => r.kind === k).length})
          </label>
        ))}
      </div>
      <label>
        Backup passphrase (12+ characters, unrecoverable if lost)
        <input
          type="password"
          autoComplete="new-password"
          value={pwd}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      <button
        disabled={pwd.length < 12 || !rows.some((r) => chosen.includes(r.kind))}
        onClick={async () => {
          try {
            if (!(await verify("Export encrypted backup"))) return;
            const selected = rows.filter((r) => chosen.includes(r.kind));
            const file = await seal(selected, pwd, chosen);
            const created = new Date().toISOString();
            const info =
              chosen.length === kinds.length
                ? await describe(file, selected, created)
                : null;
            download("backup.will", file);
            try {
              if (info) generated(info);
              set("backup", created);
            } catch {
              report(
                "Download requested. Status could not be stored. Check the saved file.",
              );
              change("");
              return;
            }
            change("");
            report("Encrypted file generated. Verify the download.");
          } catch {
            report("Backup failed. Check size (50 MB maximum).");
          }
        }}
      >
        Export encrypted backup
      </button>
      <p role="status">{msg}</p>
      <Transfer rows={rows} />
      <details>
        <summary>Danger zone</summary>
        <button
          onClick={async () => {
            if (
              (await verify("Erase local records")) &&
              confirm(
                "Permanently delete all records and deletion history on this origin? Settings remain.",
              )
            ) {
              try {
                await applyRecovery(rows, [], [], true);
                try {
                  set(key, "");
                  report("Records cleared");
                } catch {
                  report(
                    "Records cleared. Clear deletion history manually in Settings.",
                  );
                }
              } catch {
                report("Records changed. Review them before clearing.");
              }
            }
          }}
        >
          Erase local records
        </button>
      </details>
    </section>
  );
}
