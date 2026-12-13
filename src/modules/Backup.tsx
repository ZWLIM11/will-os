import { useFresh } from "../app/Session";
import { useState, useEffect } from "react";
import { useRows, download, replace, kinds } from "../database/store";
import { seal, unseal } from "../database/crypto";
import { usePref, set } from "../app/prefs";
import { Transfer } from "./Transfer";
export function Backup() {
  const verify = useFresh();
  const rows = useRows(),
    [chosen, choose] = useState([...kinds]),
    [pwd, change] = useState(""),
    [msg, report] = useState(""),
    [quota, show] = useState("");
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
      <h2>Local inventory · {rows.length} records</h2>
      <p>
        IndexedDB · unencrypted · {quota}. Browser clearing can erase your work.
        Preferences are device specific. Last backup generated · {last}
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
              ),
            );
            set("backup", new Date().toISOString());
            change("");
            report("Encrypted file generated. Verify the download.");
          } catch {
            report("Backup failed. Check size (50 MB maximum).");
          }
        }}
      >
        Export encrypted backup
      </button>
      <label>
        Restore encrypted backup (replaces all records)
        <input
          type="file"
          accept=".will"
          disabled={pwd.length < 12}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f || !(await verify("Open encrypted backup"))) return;
            try {
              const data = await unseal(f, pwd);
              if (
                confirm(
                  "Replace ALL " +
                    rows.length +
                    " current records with " +
                    data.rows.length +
                    " from " +
                    data.created +
                    "? Modules: " +
                    [...new Set(data.rows.map((r) => r.kind))].join(", "),
                )
              ) {
                await replace(data.rows, rows);
                report("Restored");
                change("");
              }
            } catch {
              report(
                "Restore failed. Check for concurrent changes, file damage or incorrect passphrase.",
              );
            }
          }}
        />
      </label>
      <button
        onClick={async () => {
          if (
            (await verify("Erase local records")) &&
            confirm(
              "Permanently delete all records on this origin? Settings remain.",
            )
          ) {
            try {
              await replace([], rows);
              report("Records cleared");
            } catch {
              report("Records changed. Review them before clearing.");
            }
          }
        }}
      >
        Erase local records
      </button>
      <p role="status">{msg}</p>
      <Transfer />
    </section>
  );
}
