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
  const verified = usePref("fileVerified", "Never"),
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
    <section>
      <h2>Recovery center</h2>
      <h3>Local inventory · {rows.length} records</h3>
      <p>
        IndexedDB · unencrypted · {quota}. Browser clearing can erase your work.
        Signing in elsewhere does not copy these records. Last export generated
        · {last}
      </p>
      <p>
        Last file verified · {verified}
        <br />
        Last recovery verified · {recovered}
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
            download(
              "backup.will",
              await seal(
                rows.filter((r) => chosen.includes(r.kind)),
                pwd,
                chosen,
              ),
            );
            set("backup", new Date().toISOString());
            if (chosen.length === kinds.length)
              set("fullBackup", new Date().toISOString());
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
                "Permanently delete all records on this origin? Settings remain.",
              )
            ) {
              try {
                await applyRecovery(rows, [], [], true);
                report("Records cleared");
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
