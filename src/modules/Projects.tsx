import { useEffect, useState } from "react";
import { Records, title, date, notes } from "../components/Records";
import { download } from "../database/store";
export function approved(s: string, host: string) {
  try {
    const u = new URL(s);
    return (
      u.protocol === "https:" &&
      u.hostname === host &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      !u.port
    );
  } catch {
    return false;
  }
}
function Monitor() {
  const [text, show] = useState("No checks yet"),
    [auto, toggle] = useState(false),
    [url, choose] = useState("/app");
  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => {
      if (!document.hidden) void check(url);
    }, 30000);
    return () => clearInterval(timer);
  }, [auto, url]);
  async function check(path: string) {
    const start = performance.now();
    try {
      const response = await fetch(path, {
        method: "HEAD",
        cache: "no-store",
        credentials: "same-origin",
        redirect: "error",
        signal: AbortSignal.timeout(5000),
      });
      show(
        path +
          " · HTTP " +
          response.status +
          " · " +
          Math.round(performance.now() - start) +
          " ms · " +
          new Date().toLocaleTimeString(),
      );
    } catch {
      show("Check failed or offline");
    }
  }
  return (
    <section>
      <h2>Site monitor</h2>
      <p>
        Check a WILL OS page from this browser. Automatic checks pause when this
        tab is hidden. External sites aren’t monitored.
      </p>
      <label>
        Target
        <select value={url} onChange={(e) => choose(e.target.value)}>
          {["/app", "/app/settings", "/app/vault"].map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
      <div className="row">
        <button onClick={() => check(url)}>Check now</button>
        <label className="row">
          <input
            type="checkbox"
            checked={auto}
            onChange={() => toggle(!auto)}
          />
          Every 30 seconds
        </label>
      </div>
      <p role="status">{text}</p>
    </section>
  );
}
export default function Projects() {
  return (
    <>
      <Monitor />
      <section>
        <a
          href="https://github.com/ZWLIM11/will-os"
          target="_blank"
          rel="noreferrer"
        >
          ZWLIM11 / will-os ↗
        </a>
        <p>
          Update project details manually. This list does not sync with GitHub
          or Cloudflare.
        </p>
      </section>
      <Records
        kind="project"
        caption="Project"
        fields={[
          title,
          date,
          ["type", "Stage", ["Planning", "Building", "Released", "Archived"]],
          ["repo", "GitHub URL", "url"],
          ["deploy", "Cloudflare dashboard URL", "url"],
          ["milestone", "Milestone"],
          ["changes", "Changelog", "area"],
          notes,
        ]}
        validate={(v) =>
          (v.repo && !approved(v.repo, "github.com")) ||
          (v.deploy && !approved(v.deploy, "dash.cloudflare.com"))
            ? "Use a clean HTTPS GitHub or Cloudflare dashboard link."
            : ""
        }
      >
        {(r) => (
          <>
            <p>
              {r.v.milestone} · {r.v.changes} · {r.v.notes}
            </p>
            {approved(r.v.repo, "github.com") && (
              <a target="_blank" rel="noreferrer" href={r.v.repo}>
                Repository ↗
              </a>
            )}
            {approved(r.v.deploy, "dash.cloudflare.com") && (
              <a target="_blank" rel="noreferrer" href={r.v.deploy}>
                Deployment dashboard ↗
              </a>
            )}
            <button
              onClick={() => {
                if (
                  confirm(
                    "Export only title, milestone and repository for publication review? Nothing is uploaded.",
                  )
                )
                  download(
                    "portfolio-review.md",
                    [r.v.title, r.v.milestone, r.v.repo].join("\n"),
                  );
              }}
            >
              Prepare portfolio draft
            </button>
          </>
        )}
      </Records>
    </>
  );
}
