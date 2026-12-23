import { useState } from "react";
import Markdown from "react-markdown";
import { Link } from "react-router-dom";
import { Terminal, ArrowUpRight } from "lucide-react";
import { identity } from "../identity";
import { Records, title, date, tags, type Field } from "../components/Records";
import {
  useRows,
  save,
  remove,
  download,
  type Values,
  type Row,
} from "../database/store";
import { canLeaveEditor } from "../app/edits";
import { day, usePref, set } from "../app/prefs";
import { Toggle } from "../components/UI";
import { useCodexLocal, useCodexDesktop } from "../app/Session";
import CodexRun, { Setup, handheld, PhonePlan } from "./CodexRun";
import {
  sources,
  statuses,
  starters,
  expand,
  redact,
  safeUrl,
  validProject,
} from "./codexModel";
const builtins: { id: string; v: Values }[] = [
  {
    id: "will",
    v: {
      title: "WILL OS",
      repo: "https://github.com/ZWLIM11/will-os",
      branch: "main",
      deployment: "https://will-os.limziwei2004.workers.dev/",
    },
  },
  {
    id: "identity",
    v: { title: "Me-Myself", deployment: identity.url, branch: "" },
  },
];
const pages = [
  "Run Codex",
  "Tasks",
  "Prompts",
  "Progress",
  "Releases",
  "Projects",
  "Connection",
];
const branch: Field = ["branch", "Branch"],
  link: Field = ["link", "GitHub issue, commit or PR", "url"];
const check = (v: Values) =>
  validProject(v)
    ? ""
    : "Check URLs, branch, length or sensitive text. Remove credentials before saving.";
function External({ url, label }: { url: string; label: string }) {
  return url && safeUrl(url) ? (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {label} <ArrowUpRight />
    </a>
  ) : null;
}
function stamp(r: Row) {
  return (
    (r.kind === "codexDoc" ? "Local file" : "Manual") +
    " · " +
    new Date(r.updated).toLocaleString("en-MY", {
      timeZone: "Asia/Kuala_Lumpur",
    }) +
    " MYT"
  );
}
function Review({ r, masked }: { r: Row; masked: boolean }) {
  const v = r.v;
  return (
    <>
      <p>
        {v.status} · {v.priority} · {v.branch} · {stamp(r)}
      </p>
      <p>{v.tags}</p>
      <External url={v.link} label="Review on GitHub" />
      {!masked ? (
        <details>
          <summary>Review details</summary>
          {[
            ["request", "Requested work"],
            ["result", "Actual outcome"],
            ["tests", "Test evidence"],
            ["diff", "Files and diff"],
            ["blockers", "Blockers / approval required"],
          ].map(([key, name]) => (
            <div key={key}>
              <strong>{name}</strong>
              <pre>{redact(v[key] || "Unrecorded")}</pre>
            </div>
          ))}
        </details>
      ) : (
        <p>Details hidden by privacy mode</p>
      )}
    </>
  );
}
function Progress({ project, rows }: { project: Values; rows: Row[] }) {
  const [rev, revision] = useState(""),
    [branch, change] = useState(project.branch || ""),
    [msg, report] = useState("");
  return (
    <section>
      <h2>Project documents</h2>
      <p>
        Import a reviewed local Markdown file up to 96 KB. Content stays in this
        browser. Remove personal information and credentials first. No remote
        images, active links or instructions will run.
      </p>
      <div className="grid">
        <label>
          Document branch
          <input value={branch} onChange={(e) => change(e.target.value)} />
        </label>
        <label>
          Revision or source
          <input
            value={rev}
            maxLength={120}
            onChange={(e) => revision(e.target.value)}
          />
        </label>
      </div>
      <label>
        Import project document
        <input
          type="file"
          accept=".md"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            if (
              !sources.includes(file.name) ||
              file.size > 96000 ||
              !rev.trim() ||
              !branch.trim()
            ) {
              report(
                "Enter a branch and source, then choose one of the listed filenames within 96 KB.",
              );
              return;
            }
            try {
              const text = await file.text(),
                body = redact(text);
              if (
                text !== body &&
                !confirm(
                  "Potentially sensitive content detected. Import a redacted copy?",
                )
              )
                return;
              const existing = rows.find((r) => r.v.title === file.name);
              if (existing && !confirm("Replace this local document copy?"))
                return;
              await save(
                "codexDoc",
                {
                  title: file.name,
                  body,
                  date: day(),
                  branch,
                  project: project.key,
                  source: rev,
                },
                existing?.id,
              );
              report("Local document saved.");
            } catch {
              report("Check the document, source, branch and storage.");
            }
          }}
        />
      </label>
      <p role="status">{msg}</p>
      {sources.map((file) => {
        const r = rows.find((r) => r.v.title === file);
        return r ? (
          <details key={file}>
            <summary>{file}</summary>
            <p>
              {r.v.branch} · {r.v.source} · {stamp(r)}
            </p>
            <button onClick={() => remove(r)}>Remove local copy</button>
            <div className="reading">
              <Markdown
                skipHtml
                components={{
                  img: ({ alt }) => <span>{alt}</span>,
                  a: ({ children }) => <span>{children}</span>,
                  h1: ({ children }) => <h3>{children}</h3>,
                }}
              >
                {r.v.body}
              </Markdown>
            </div>
          </details>
        ) : (
          <p key={file}>{file} · Awaiting import</p>
        );
      })}
    </section>
  );
}
function Library({ project, rows }: { project: Values; rows: Row[] }) {
  const [template, edit] = useState(starters[0][1]),
    [name, rename] = useState(starters[0][0]),
    [request, write] = useState(""),
    [msg, report] = useState("");
  const prompt = expand(template, {
    project: project.title,
    branch: project.branch,
    request,
  });
  const safe = redact(prompt) === prompt && prompt.length > 0;
  return (
    <section>
      <h2>Prompt library</h2>
      <p>
        Only the selected project, branch and your request fill the
        placeholders. Copying does not start an agent.
      </p>
      <label>
        Template
        <select
          defaultValue="0"
          onChange={(e) => {
            const [name, text] = starters[Number(e.target.value)];
            rename(name);
            edit(text);
            report("");
          }}
        >
          {starters.map(([n], i) => (
            <option key={n} value={i}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <label>
        Prompt name
        <input
          value={name}
          onChange={(e) => rename(e.target.value)}
          maxLength={120}
        />
      </label>
      <label>
        Template text
        <textarea
          value={template}
          rows={6}
          onChange={(e) => edit(e.target.value)}
          maxLength={24000}
        />
      </label>
      <label>
        Request
        <textarea
          value={request}
          onChange={(e) => write(e.target.value)}
          maxLength={12000}
        />
      </label>
      <h3>Prompt preview</h3>
      <pre>{redact(prompt)}</pre>
      {!safe && <p>Remove sensitive material or supply a prompt.</p>}
      <div className="row">
        <button
          disabled={!safe || !name.trim()}
          onClick={async () => {
            try {
              await save("codexPrompt", {
                title: name,
                body: template,
                project: project.key,
                date: day(),
              });
              report("Saved a local copy.");
            } catch {
              report("Check your text and storage.");
            }
          }}
        >
          Save template copy
        </button>
        <button
          disabled={!safe}
          onClick={() =>
            navigator.clipboard.writeText(prompt).then(
              () => report("Copied."),
              () => report("Clipboard unavailable. Select the preview."),
            )
          }
        >
          Copy prompt
        </button>
        <button
          disabled={!safe}
          onClick={() => download("codex-prompt.md", prompt)}
        >
          Export Markdown
        </button>
      </div>
      <p role="status">{msg}</p>
      {rows.map((r) => (
        <div key={r.id} className="row">
          <button
            onClick={() => {
              rename(r.v.title);
              edit(r.v.body);
            }}
          >
            {r.v.title}
          </button>
          <small>{stamp(r)}</small>
          <button onClick={() => remove(r)}>Delete copy</button>
        </div>
      ))}
    </section>
  );
}
function Connection({ history }: { history: Row[] }) {
  const local = useCodexLocal();
  const desktop = useCodexDesktop();
  const provider = usePref("codingProvider", "Local manual"),
    enabled = usePref("codingAudit") === "true";
  return (
    <section>
      <h2>Connection &amp; audit</h2>
      <label>
        Preferred provider
        <select
          value={provider}
          onChange={(e) => set("codingProvider", e.target.value)}
        >
          {["Local manual", "Codex on this computer", "Hosted agent"].map(
            (k) => (
              <option key={k}>{k}</option>
            ),
          )}
        </select>
      </label>
      <p>
        {provider === "Local manual"
          ? "Available · Level A. Tasks, prompts, file import and reviews stay local."
          : provider === "Hosted agent"
            ? "Disabled · Level C requires a separate security and billing decision."
            : handheld()
              ? "Run on your paired Windows PC. Plan tasks and edit prompts here."
              : local
                ? "Local pairing active. Use Run Codex to submit a reviewed request."
                : desktop
                  ? "Run Codex connects to WILL OS Codex in the Windows tray. Sign in on this PC to use it."
                  : "Start the manual companion with Start-Codex.cmd, then open Run Codex."}
      </p>
      <p>
        Check usage in Codex. A WILL OS login does not extend a ChatGPT session.
        The companion verifies the CLI before each run and accepts ChatGPT
        sign-in only.
      </p>
      <External
        url="https://developers.openai.com/codex/app-server"
        label="Runtime documentation"
      />
      <p>
        Sign in through the official Codex client on your computer. Never paste
        account tokens or passwords into a task. Provider preferences cannot
        start a run.
      </p>
      <Toggle
        name="codingAudit"
        label="Keep manual change history for this device"
      />
      <p>
        {enabled
          ? "Records event type and timestamp for future coding changes across projects."
          : "New event retention is off."}{" "}
        Saved tasks and documents persist until deleted. Audit entries exclude
        project text.
      </p>
      {history.slice(0, 20).map((r) => (
        <p key={r.id}>
          {r.v.title} · {stamp(r)}{" "}
          <button onClick={() => remove(r)}>Delete event</button>
        </p>
      ))}
      <button
        disabled={!history.length}
        onClick={() =>
          download(
            "codex-events.json",
            JSON.stringify(
              history.map((r) => ({
                at: r.updated,
                action: redact(r.v.title),
              })),
              null,
              2,
            ),
          )
        }
      >
        Export redacted audit
      </button>
    </section>
  );
}
export default function Codex() {
  const rows = useRows([
    "codexProject",
    "codexTask",
    "codexDoc",
    "codexPrompt",
    "codexRelease",
    "codexAudit",
  ]);
  const local = useCodexLocal();
  const desktop = useCodexDesktop();
  const [page, select] = useState(local || desktop ? "Run Codex" : "Tasks"),
    [id, switchTo] = useState("will");
  const saved = rows.filter((r) => r.kind === "codexProject");
  const all = [
    ...builtins.map((b) => saved.find((r) => r.v.seed === b.id) || b),
    ...saved.filter((r) => !r.v.seed),
  ];
  const chosen = all.find((r) => (r.v.seed || r.id) === id) || all[0],
    key = chosen.v.seed || chosen.id;
  const project: Values = { ...chosen.v, key },
    masked = usePref("privacy", "true") === "true";
  const related = rows
    .filter((r) => r.v.project === key)
    .sort((a, b) => b.updated.localeCompare(a.updated));
  const tasks = related.filter((r) => r.kind === "codexTask");
  const active = project.state !== "Archived";
  // A preference changed by another tab must never replace this editor
  // or connect a planning tab to the companion.
  const [planning, plan] = useState(() => {
    try {
      return (
        handheld() || localStorage.getItem("will.codexPlanning") === "true"
      );
    } catch {
      return true;
    }
  });
  const [modeWarning, warnMode] = useState(false);
  function changeProject(next: string) {
    if (key !== next && canLeaveEditor()) switchTo(next);
  }
  const live = (desktop || local) && page === "Run Codex";
  return (
    <>
      {!handheld() && (
        <label className="row">
          <input
            type="checkbox"
            checked={planning}
            aria-describedby="mode-scope"
            onChange={(e) => {
              if (page === "Run Codex" && !canLeaveEditor()) return;
              const enabled = e.target.checked;
              plan(enabled);
              try {
                set("codexPlanning", String(enabled));
                warnMode(false);
              } catch {
                warnMode(true);
              }
            }}
          />
          Plan only on this device
        </label>
      )}
      {!handheld() && (
        <small id="mode-scope" role="status">
          {modeWarning
            ? "Mode changed for this view only. Check your choice when you return."
            : "Other open tabs keep their mode."}
        </small>
      )}
      {live ? (
        <div className="code-project">
          <label>
            Selected project
            <select value={key} onChange={(e) => changeProject(e.target.value)}>
              {all.map((p) => (
                <option key={p.id} value={p.v.seed || p.id}>
                  {p.v.title}
                  {p.v.state === "Archived" ? " · Archived" : ""}
                </option>
              ))}
            </select>
          </label>
          <span className="chip">{project.branch || "No branch"}</span>
          <External url={project.repo} label="GitHub" />
          <a
            href="https://chatgpt.com/codex/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Codex <ArrowUpRight />
          </a>
        </div>
      ) : (
        <section className="command">
          <div className="between">
            <small>
              <Terminal /> {local ? "Local companion" : "Task board · Manual"}
            </small>
            <small>
              {local ? "Paired on this PC" : "Execution on your PC only"}
            </small>
          </div>
          <div className="grid">
            <label>
              Selected project
              <select
                value={key}
                onChange={(e) => changeProject(e.target.value)}
              >
                {all.map((p) => (
                  <option key={p.id} value={p.v.seed || p.id}>
                    {p.v.title}
                    {p.v.state === "Archived" ? " · Archived" : ""}
                  </option>
                ))}
              </select>
            </label>
            <div>
              <small>Default branch</small>
              <p>
                <strong>{project.branch || "Unspecified"}</strong>
              </p>
            </div>
            <div>
              <small>Last local activity</small>
              <p>{related[0] ? stamp(related[0]) : "No local changes"}</p>
            </div>
          </div>
          <div className="row">
            <a
              className="primary"
              href="https://chatgpt.com/codex/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Codex <ArrowUpRight />
            </a>
            <External url={project.repo} label="GitHub" />
            {project.repo && project.branch && (
              <External
                url={project.repo + "/tree/" + project.branch}
                label="Branch"
              />
            )}
            <External url={project.deployment} label="Deployment" />
            <Link to="/app/lab/projects">Site checks</Link>
          </div>
        </section>
      )}
      <div
        className="row command-tabs"
        role="group"
        aria-label="Command Center views"
      >
        {pages.map((name) => (
          <button
            aria-pressed={page === name}
            key={name}
            onClick={() => {
              if (name !== page && canLeaveEditor()) select(name);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="command-panel" key={page + key}>
        {page === "Projects" ? (
          <>
            <p>
              These two starter links are available offline. Save a local
              profile to edit or archive either one. Local filesystem access is
              disabled.
            </p>
            {builtins
              .filter((b) => !saved.some((r) => r.v.seed === b.id))
              .map((b) => (
                <button
                  key={b.id}
                  onClick={async () => {
                    try {
                      await save("codexProject", {
                        ...b.v,
                        state: "Active",
                        date: day(),
                        seed: b.id,
                      });
                    } catch {
                      alert("Cannot save profile.");
                    }
                  }}
                >
                  Customize {b.v.title}
                </button>
              ))}
            <Records
              kind="codexProject"
              caption="Coding project"
              fields={[
                title,
                date,
                ["repo", "GitHub repository", "url"],
                branch,
                ["deployment", "Deployment URL", "url"],
                tags,
                ["state", "Availability", ["Active", "Archived"]],
                ["notes", "Project notes", "area"],
              ]}
              validate={check}
            />
          </>
        ) : page === "Connection" ? (
          <Connection history={rows.filter((r) => r.kind === "codexAudit")} />
        ) : !active ? (
          <p>Archived project. Restore it under Projects to work here.</p>
        ) : page === "Run Codex" ? (
          planning ? (
            <PhonePlan key={key} tasks={tasks} project={project} />
          ) : local || desktop ? (
            <CodexRun project={project} tasks={tasks} />
          ) : (
            <Setup />
          )
        ) : page === "Tasks" ? (
          <>
            <p>
              Local task board · Manual status only. Editing a task cannot run
              code, grant approval or change GitHub.
            </p>
            <div className="row">
              {statuses.map((s) => (
                <span key={s} className="chip">
                  {s} · {tasks.filter((r) => r.v.status === s).length}
                </span>
              ))}
            </div>
            <Records
              kind="codexTask"
              caption="Coding task"
              scope={key}
              initial={{ project: key, branch: project.branch || "" }}
              validate={check}
              fields={[
                title,
                date,
                ["status", "Task state", statuses],
                ["priority", "Priority", ["Normal", "Urgent", "High", "Low"]],
                branch,
                link,
                tags,
                ["request", "Requested work", "area", true],
                ["result", "Actual outcome", "area"],
                ["tests", "Test evidence", "area"],
                ["diff", "Files and diff", "area"],
                ["blockers", "Blockers / approval required", "area"],
              ]}
            >
              {(r) => <Review r={r} masked={masked} />}
            </Records>
          </>
        ) : page === "Prompts" ? (
          <Library
            project={project}
            rows={related.filter((r) => r.kind === "codexPrompt")}
          />
        ) : page === "Progress" ? (
          <Progress
            project={project}
            rows={related.filter((r) => r.kind === "codexDoc")}
          />
        ) : (
          <Records
            kind="codexRelease"
            scope={key}
            initial={{ project: key, branch: project.branch || "" }}
            caption="Release"
            validate={check}
            fields={[
              title,
              date,
              branch,
              link,
              [
                "status",
                "Deployment status",
                ["Unknown", "Preview", "Released", "Rolled back"],
              ],
              ["tests", "Test evidence", "area"],
              ["result", "Changes", "area"],
              ["diff", "Files and diff", "area"],
            ]}
          >
            {(r) => <Review r={r} masked={masked} />}
          </Records>
        )}
      </div>
    </>
  );
}
