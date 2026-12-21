import { Link } from "react-router-dom";
import { key } from "../database/deletion";
import {
  describe,
  generated,
  useBackupStatus,
  fullCoverage,
} from "./backupStatus";
import { useFresh } from "../app/Session";
import { useState, useEffect } from "react";
import {
  useRowRead,
  download,
  applyRecovery,
  kinds,
  workspaceRevision,
  readWorkspace,
  sameRows,
} from "../database/store";
import { seal } from "../database/crypto";
import { usePref, set } from "../app/prefs";
import { Transfer } from "./Transfer";
export function Backup() {
  const verify = useFresh();
  const { rows, failed, loading } = useRowRead(),
    [busy, setBusy] = useState(false),
    [chosen, choose] = useState([...kinds]),
    [pwd, change] = useState(""),
    [msg, report] = useState(""),
    [quota, show] = useState("");
  const status = useBackupStatus(),
    historical = usePref("fileVerified"),
    other = usePref("otherVerification"),
    checkpoint = usePref("checkpointVerified"),
    legacy = usePref("fullBackup"),
    recovered = usePref("recovered", "Never");
  const last = usePref("backup", "Never");
  useEffect(() => {
    navigator.storage
      ?.estimate?.()
      .then((s) =>
        show(
          Math.round((s.usage || 0) / 1e6) +
            " / " +
            Math.round((s.quota || 0) / 1e6) +
            " MB",
        ),
      )
      .catch(() => show(""));
  }, [rows.length]);
  return (
    <section id="recovery">
      <div className="recovery-heading">
        <div>
          <h2>Recovery center</h2>
          <p>
            This browser only · Local records unencrypted · Automatic sync off
          </p>
        </div>
        <Link to="/app/settings#devices">Lost a device?</Link>
      </div>
      <div className="evidence">
        <div role="status">
          <strong>{status.title}</strong>
          {status.mode === "matched" && (
            <p>Matched at {status.format(status.comparison?.at)}</p>
          )}
          {status.mode === "error" && (
            <p>
              Check browser storage and your saved file. Evidence may be
              incomplete.
            </p>
          )}
          {status.mode === "unknown" && (
            <p>
              Reopen your full file to compare the actual records. This
              comparison lasts only in this open workspace.
            </p>
          )}
        </div>
        {status.action && status.target !== "recovery" && (
          <Link
            className="primary"
            onClick={() => {
              if (status.target === "export") choose([...kinds]);
            }}
            to={"/app/settings#" + status.target}
          >
            {status.action}
          </Link>
        )}
      </div>
      <dl className="evidence-list">
        <div>
          <dt>Full export generated</dt>
          <dd>
            {status.format(status.info?.created || legacy)}
            {status.info && (
              <span>
                {status.info.records}{" "}
                {status.info.records === 1 ? "record" : "records"} ·{" "}
                {fullCoverage} categories
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>Exact file reopened</dt>
          <dd>{status.format(status.verified)}</dd>
        </div>
        <div>
          <dt>Backup reminder · every {status.days} days</dt>
          <dd>
            {(status.info || legacy) && status.overdue ? "Due · " : ""}
            {status.dueAt ? status.format(status.dueAt) : "No full export date"}
          </dd>
        </div>
        <div>
          <dt>Last successful import</dt>
          <dd>{status.format(recovered)}</dd>
        </div>
        <div>
          <dt>Restore rehearsal</dt>
          <dd>No restore test recorded here</dd>
        </div>
        <div>
          <dt>Local inventory</dt>
          <dd>
            {status.count === undefined
              ? status.mode === "error"
                ? "Unavailable"
                : "Checking…"
              : status.count + " records"}
            {quota && <span>{quota} browser storage</span>}
          </dd>
        </div>
      </dl>
      <details>
        <summary>Other checks and downloads</summary>
        <p>Last export request · {status.format(last)}</p>
        {other && (
          <p>
            Other file checked · {other.split(" · ")[0]} ·{" "}
            {status.format(other.split(" · ")[1])}
          </p>
        )}
        {checkpoint && (
          <p>Replacement checkpoint checked · {status.format(checkpoint)}</p>
        )}
        {historical && (
          <p>
            Earlier check without file identity · {status.format(historical)}
          </p>
        )}
        <p>
          Opening a file checks readability at that time. It cannot prove the
          file is still available or a restore succeeded.
        </p>
      </details>
      <details>
        <summary>How to recover after losing a device</summary>
        <strong>Can you reach this file without this laptop?</strong>
        <p>A file check cannot confirm access from another device.</p>
        <ol>
          <li>
            Keep a verified encrypted file somewhere accessible without this
            device. Keep the passphrase separately.
          </li>
          <li>
            Sign in on a trusted device and review{" "}
            <Link to="/app/settings#devices">Session &amp; Devices</Link>.
            Revoking a session leaves local records on the missing device.
          </li>
          <li>
            Reopen your file, review the date and compare categories before
            confirming any changes. Changes made after this backup on a lost
            device are unknown.
          </li>
          <li>
            Rehearse recovery in a disposable profile. Keep original photos
            separately. A .willphotos file covers up to ten processed gallery
            copies.
          </li>
        </ol>
      </details>
      <details>
        <summary>What a full workspace backup covers</summary>
        <p>
          A complete .will file covers all {fullCoverage} categories, including
          empty categories, local attachments and saved planning records. Limit
          30,000 records and 50,000,000 bytes before encryption.
        </p>
        <p>
          Keep separate copies of spreadsheet sources and originals.
          Preferences, tab drafts, deletion history, verification evidence,
          unsaved previews, sign-in, hosted gallery and the companion
          installation are outside this export.
        </p>
      </details>
      {failed && (
        <p role="alert">
          Local records unavailable. Check storage before exporting.
        </p>
      )}
      <h3 id="export" tabIndex={-1}>
        Export this browser
      </h3>
      <p>
        {chosen.length === kinds.length
          ? "Full workspace"
          : "Partial selection"}{" "}
        · {chosen.length} of {kinds.length} categories
      </p>
      {chosen.length !== kinds.length && (
        <button onClick={() => choose([...kinds])}>
          Select all categories
        </button>
      )}{" "}
      <button
        onClick={async () => {
          try {
            report(
              (await navigator.storage?.persist?.())
                ? "Persistence granted"
                : "Persistence unavailable",
            );
          } catch {
            report("Persistence unavailable");
          }
        }}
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
        disabled={
          busy ||
          loading ||
          failed ||
          pwd.length < 12 ||
          status.count === undefined ||
          rows.length !== status.count ||
          (!rows.some((r) => chosen.includes(r.kind)) &&
            !(
              status.info &&
              chosen.length === kinds.length &&
              status.count === 0
            ))
        }
        onClick={async () => {
          try {
            setBusy(true);
            if (!(await verify("Export encrypted backup"))) return;
            const snapshot = workspaceRevision();
            const latest = await readWorkspace();
            if (!sameRows(rows, latest)) {
              report(
                "Records changed. Review the current selection and export again.",
              );
              return;
            }
            const selected = latest.filter((r) => chosen.includes(r.kind));
            const file = await seal(selected, pwd, chosen);
            const created = new Date().toISOString();
            const info =
              chosen.length === kinds.length
                ? await describe(file, selected, created)
                : null;
            if (snapshot !== workspaceRevision()) {
              report(
                "Records changed. Review the current selection and export again.",
              );
              return;
            }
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
          } finally {
            setBusy(false);
          }
        }}
      >
        Export encrypted backup
      </button>
      <p role="status">{msg}</p>
      <Transfer selectAll={() => choose([...kinds])} />
      <details>
        <summary>Danger zone</summary>
        <button
          onClick={async () => {
            if (
              !failed &&
              !loading &&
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
