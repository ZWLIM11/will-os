import { useSyncExternalStore } from "react";
import { usePref } from "../app/prefs";
import { HardDrive, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useBackupStatus } from "./backupStatus";
import { capture } from "./Capture";
const phone = window.matchMedia("(max-width: 899px)");
function subscribe(fn: () => void) {
  phone.addEventListener("change", fn);
  return () => phone.removeEventListener("change", fn);
}
export function RecoverySummary() {
  const b = useBackupStatus();
  const quiet =
    b.mode === "matched" ||
    (b.mode === "unknown" && !b.overdue) ||
    b.hidden ||
    (!b.enabled && b.mode !== "error");
  const imported = usePref("recovered");
  const narrow = useSyncExternalStore(subscribe, () => phone.matches);
  const collapsed =
    quiet && narrow && !["loading", "error", "empty"].includes(b.mode);
  const body = (
    <>
      <h2>
        <HardDrive /> This browser only
      </h2>
      {!collapsed && <p className="scope">Unencrypted records · Sync off</p>}
      <div className="file-status" role="status">
        {!collapsed && <strong>{b.title}</strong>}
        {b.verified && !collapsed && (
          <span>File reopened {b.format(b.verified, true)}</span>
        )}
        {b.mode === "empty" && (
          <span>
            Sign-in opens your hosted gallery. Tasks, notes and finances stay on
            each device.
          </span>
        )}
        {b.mode === "unknown" && (
          <span>
            {b.overdue ? "Backup reminder due. " : ""}Compare when you have the
            file.
          </span>
        )}
        {b.mode === "matched" && (
          <span>Matched at {b.format(b.comparison?.at)}</span>
        )}
        {b.mode !== "loading" && <span>No restore test recorded here</span>}
      </div>
      {b.action && (
        <Link
          className={quiet ? "summary-link" : "primary"}
          to={"/app/settings#" + b.target}
        >
          {b.action}
          <ArrowRight />
        </Link>
      )}
      {b.mode === "empty" && (
        <button onClick={() => capture("Task")}>Start here</button>
      )}
      {!narrow && (b.info || b.legacy || imported) && (
        <details className="recovery-dates">
          <summary>Backup history</summary>
          <dl>
            <dt>Full export generated</dt>
            <dd>{b.format(b.info?.created || b.legacy)}</dd>
            <dt>Next reminder · every {b.days} days</dt>
            <dd>{b.format(b.dueAt)}</dd>
            <dt>Last successful import</dt>
            <dd>{b.format(imported)}</dd>
          </dl>
        </details>
      )}
      <div className="recovery-links">
        {b.target !== "recovery" && (
          <Link to="/app/settings#recovery">Recovery details</Link>
        )}
        {!collapsed && <Link to="/app/settings#devices">Lost a device?</Link>}
      </div>
    </>
  );
  return (
    <section
      className={"recovery-summary" + (quiet ? " quiet" : "")}
      aria-label="Recovery status"
      data-state={b.mode}
    >
      {collapsed ? (
        <details className="compact-status">
          <summary>
            <span>This browser only · Unencrypted · Sync off</span>
            <strong>{b.title}</strong>
            {b.verified && (
              <span>File reopened {b.format(b.verified, true)}</span>
            )}
          </summary>
          {body}
        </details>
      ) : (
        body
      )}
      {collapsed && (
        <div className="recovery-links">
          <Link to="/app/settings#devices">Lost a device?</Link>
        </div>
      )}
    </section>
  );
}
