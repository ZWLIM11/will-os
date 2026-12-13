import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Play,
  Square,
  ShieldCheck,
  Paperclip,
  MessageSquare,
  RefreshCw,
  Monitor,
  Sparkles,
  FileCode2,
  GitPullRequest,
  Bug,
  Plus,
} from "lucide-react";
import { useFresh, useCodexDesktop } from "../app/Session";
import { pcClient } from "./pcClient";
import { Files, Patch, type Source } from "./CodexFiles";
import { download, type Values, type Row } from "../database/store";
import { redact } from "./codexModel";
import "./codex.css";

type Job = {
  prompt: string;
  history: {
    id: string;
    prompt: string;
    text: string;
    status: string;
    updated: number;
  }[];
  id: string;
  project: string;
  branch: string;
  note: string;
  status: string;
  updated: number;
  text: string;
  model: string;
  count: number;
  followUp: boolean;
  deltas: number;
};
const address = "http://codex.localhost:4178/login";
const active = (job: Job | null) =>
  !!job && ["Checking", "Running", "Stopping"].includes(job.status);
export function Setup() {
  return (
    <section>
      <small>ChatGPT plan · On this PC</small>
      <h2>Run Codex locally</h2>
      <p>
        Open <strong>Start-Codex.cmd</strong> from your WILL OS checkout on
        Windows. Keep the terminal open. Enter its temporary pairing code in the
        local window.
      </p>
      <a href={address} target="_blank" rel="noopener noreferrer">
        Open local Command Center <ExternalLink />
      </a>
      <p>
        This page cannot check the companion. Copy a prompt from the library and
        review it locally. No hosted session, files or saved records transfer
        automatically.
      </p>
      <p>
        Uses your Codex allowance through ChatGPT. Check your plan and any extra
        usage settings in Codex. No API key fallback.
      </p>
    </section>
  );
}
async function localSend(body: object) {
  const response = await fetch("/api/codex", {
    method: "POST",
    body: JSON.stringify(body),
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error",
    headers: { "Content-Type": "application/json", "X-Will-Intent": "codex" },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(String(response.status));
  const data: { job: Job | null } = await response.json();
  return data.job;
}
function errorText(e: unknown, desktop: boolean) {
  const code = e instanceof Error ? e.message : "";
  if (code === "409")
    return "The conversation changed or is busy in another window. Refresh status before continuing.";
  if (["400", "413", "422"].includes(code))
    return "Check the prompt, file names, size and sensitive content. No turn started.";
  if (desktop) {
    if (["403", "401", "owner"].includes(code))
      return "Connection expired. Refresh status or sign in to WILL OS again.";
    return "Check the WILL OS Codex tray icon and your browser’s local network permission, then refresh status. Check any pending turn before retrying.";
  }
  if (code === "401" || code === "428")
    return "Pair again with the code from the local terminal.";
  return "Connection lost. The outcome is unknown. Check status before starting another turn.";
}
export default function CodexRun({
  project,
  tasks,
}: {
  project: Values;
  tasks: Row[];
}) {
  const verify = useFresh();
  const desktop = useCodexDesktop();
  const [send] = useState(() => (desktop ? pcClient() : localSend));
  const [job, setJob] = useState<Job | null>(null),
    [ready, setReady] = useState(false),
    [prompt, write] = useState(""),
    [files, attach] = useState<Source[]>([]),
    [review, preview] = useState(false),
    [message, report] = useState(""),
    [waiting, wait] = useState(false),
    [error, warn] = useState(""),
    [copied, copy] = useState(false);
  const sequence = useRef(0);
  const branch = project.branch || "";
  const running = active(job);
  const same = !job || (job.project === project.title && job.branch === branch);
  const canStart =
    ready && !waiting && !running && same && (!job || job.followUp);
  async function refresh() {
    const current = ++sequence.current;
    try {
      const fresh = await send({ action: "status" });
      if (current !== sequence.current) return;
      setJob(fresh);
      setReady(true);
      warn("");
    } catch (e) {
      if (current === sequence.current) {
        warn(errorText(e, desktop));
        setReady(false);
      }
    }
  }
  useEffect(() => {
    void refresh();
    return () => {
      sequence.current++;
    };
  }, []);
  useEffect(() => {
    if (!running || waiting || !ready) return;
    const timer = setTimeout(() => void refresh(), 600);
    return () => clearTimeout(timer);
  }, [job, running, waiting, ready]);
  async function act(action: "start" | "stop" | "clear") {
    if (waiting) return;
    wait(true);
    warn("");
    report("");
    copy(false);
    const current = ++sequence.current;
    const payload =
      action === "start"
        ? {
            action,
            id: crypto.randomUUID(),
            previous: job?.id ?? null,
            approve: true,
            project: project.title,
            branch,
            prompt,
            files: files.map(({ name, text }) => ({ name, text })),
          }
        : { action, id: job?.id };
    try {
      let next;
      try {
        next = await send(payload);
      } catch (e) {
        if (!(e instanceof Error) || e.message !== "428" || action !== "start")
          throw e;
        // A 428 is issued before processing any part of a turn.
        if (
          !(await verify("Confirm this Codex turn")) ||
          current !== sequence.current
        )
          return;
        next = await send(payload);
      }
      if (current !== sequence.current) return;
      setJob(next);
      setReady(true);
      if (action !== "stop") {
        preview(false);
        write("");
        attach([]);
      }
    } catch (e) {
      if (current !== sequence.current) return;
      warn(errorText(e, desktop));
      if (!(e instanceof Error) || !["400", "422", "413"].includes(e.message))
        setReady(false);
      preview(false);
    } finally {
      wait(false);
    }
  }
  async function read(selected: File[]) {
    report("");
    wait(true);
    try {
      if (
        selected.length + files.length > 4 ||
        selected.reduce((n, f) => n + f.size, 0) +
          files.reduce(
            (n, f) => n + new TextEncoder().encode(f.text).length,
            0,
          ) >
          24000
      )
        throw Error();
      const result = await Promise.all(
        selected.map(async (file) => {
          const text = new TextDecoder("utf-8", { fatal: true }).decode(
            await file.arrayBuffer(),
          );
          if (redact(text) !== text || !text.trim() || text.includes("\0"))
            throw Error();
          return { name: file.name, text, original: text };
        }),
      );
      const all = [...files, ...result];
      if (new Set(all.map((f) => f.name.toLowerCase())).size !== all.length)
        throw Error();
      attach(all);
    } catch {
      report(
        "Choose up to four small UTF-8 source files without credentials or private paths. Maximum 24 KB combined.",
      );
    } finally {
      wait(false);
    }
  }

  const history = job?.history ?? [];
  const size = files.reduce(
    (n, f) => n + new TextEncoder().encode(f.text).length,
    0,
  );
  function inspect() {
    if (!prompt.trim() || waiting || running || review) return;
    if (
      [prompt, project.title, branch, ...files.map((f) => f.text)].some(
        (t) => redact(t) !== t,
      ) ||
      files.some((f) => !f.text.trim()) ||
      size > 24000
    ) {
      report(
        "Remove sensitive content or empty files. Keep source under 24 KB.",
      );
      return;
    }
    report("");
    preview(true);
  }
  const heading = !ready
    ? error
      ? "Disconnected"
      : "Connecting to PC"
    : (job?.status ?? "Ready for review");
  const follow = job?.followUp && same;
  return (
    <div className="codex-live">
      <div className="code-top">
        <div className="row">
          <Monitor />
          <strong>{desktop ? "Windows companion" : "Local companion"}</strong>
          <span className="code-dot" data-up={ready} />
          <h2 aria-live="polite">{heading}</h2>
        </div>
        <div className="row">
          <button disabled={waiting || review} onClick={() => void refresh()}>
            <RefreshCw />
            Refresh status
          </button>
          {job && !running && (
            <button
              disabled={waiting || review}
              onClick={() => void act("clear")}
            >
              End conversation
            </button>
          )}
          {running && (
            <button
              disabled={waiting || job?.status === "Stopping"}
              onClick={() => void act("stop")}
            >
              <Square />
              Stop turn
            </button>
          )}
        </div>
      </div>
      <div className="code-side">
        <small>Workspace</small>
        <button
          disabled={running || waiting || review}
          onClick={() => {
            if (
              (prompt.trim() || files.length || job) &&
              !confirm(
                "Start a new chat? The current conversation and unsent changes will be cleared.",
              )
            )
              return;
            if (job) void act("clear");
            else {
              attach([]);
              write("");
              report("");
            }
          }}
        >
          <Plus />
          New chat
        </button>
        <small>Conversation</small>
        {job && same ? (
          <div className="code-turns">
            {[...history, job].map((v, i) => (
              <button
                key={v.id}
                aria-label={"Show turn " + (i + 1)}
                onClick={() =>
                  document
                    .getElementById("turn-" + v.id)
                    ?.scrollIntoView({ block: "nearest" })
                }
              >
                <MessageSquare />
                <span>
                  {i + 1} · {v.prompt}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p>No turns in this chat</p>
        )}
        <small>Saved tasks</small>
        {tasks.length ? (
          <div className="code-turns">
            {tasks.map((t) => (
              <button
                key={t.id}
                disabled={waiting || review || running}
                onClick={() => write(t.v.request || "")}
              >
                <FileCode2 />
                <span>{t.v.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <p>Save a request in Tasks to reuse it here.</p>
        )}
        <div className="code-guard">
          <ShieldCheck />
          Read-only access
          <br />
          ChatGPT plan · No API key
        </div>
      </div>
      <div className="code-main">
        {error && <p role="alert">{error}</p>}
        {!same && (
          <p role="alert">
            An active chat belongs to {job?.project} on{" "}
            {job?.branch || "an unspecified branch"}. Select that project or end
            the conversation.
          </p>
        )}
        {(!job || !same) && !review && (
          <div className="code-welcome">
            <Sparkles />
            <h2>What are we building?</h2>
            <p>
              {project.title} · {branch || "No branch"} · Only files you attach
              are shared.
            </p>
            <div className="row">
              <button
                disabled={waiting}
                onClick={() =>
                  write(
                    "Review the attached code. Explain the most important issue and propose a minimal fix.",
                  )
                }
              >
                <FileCode2 />
                Review code
              </button>
              <button
                disabled={waiting}
                onClick={() =>
                  write(
                    "Help me debug this issue. Give the likely cause and a regression test.\n\n",
                  )
                }
              >
                <Bug />
                Debug
              </button>
              <button
                disabled={waiting}
                onClick={() =>
                  write(
                    "Propose a unified diff for the attached source. Explain how to verify it.\n\nChange requested: ",
                  )
                }
              >
                <GitPullRequest />
                Draft a patch
              </button>
            </div>
          </div>
        )}
        {job && same && (
          <div className="code-chat">
            {history.map((turn, i) => (
              <details key={turn.id} id={"turn-" + turn.id}>
                <summary>
                  {i + 1} · {turn.prompt.slice(0, 70)} · {turn.status}
                </summary>
                <pre>{turn.prompt}</pre>
                <Patch text={turn.text} />
              </details>
            ))}
            <div className="code-question" id={"turn-" + job.id}>
              {job.prompt}
            </div>
            <div className="between">
              <strong>Codex</strong>
              <small>
                {job.model || "Local companion"} ·{" "}
                {new Date(job.updated).toLocaleTimeString("en-MY", {
                  timeZone: "Asia/Kuala_Lumpur",
                })}{" "}
                MYT
              </small>
            </div>
            {job.text && (
              <div className="codex-reply">
                <Patch text={job.text} />
              </div>
            )}
            <p>{job.note}</p>
            <p>
              {job.project} · {job.branch} · Turn {job.count} / 8 · {job.deltas}{" "}
              text updates
            </p>
            {!!job.text && !running && (
              <div className="row">
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(job.text).then(
                      () => copy(true),
                      () =>
                        report("Clipboard unavailable. Select the response."),
                    )
                  }
                >
                  {copied ? <Check /> : <Copy />}
                  {copied ? "Copied" : "Copy reply"}
                </button>
                <button onClick={() => download("codex-response.md", job.text)}>
                  Save response
                </button>
                <button
                  onClick={() =>
                    download(
                      "codex-chat.md",
                      [...history, job]
                        .map(
                          (t) =>
                            "## You\n\n" +
                            t.prompt +
                            "\n\n## Codex\n\n" +
                            t.text,
                        )
                        .join("\n\n"),
                    )
                  }
                >
                  Save chat
                </button>
              </div>
            )}
            {!running && !job.followUp && <p>Start a new chat to continue.</p>}
          </div>
        )}
        {review ? (
          <div className="code-review">
            <h2>Review before sending</h2>
            <p>
              Send to OpenAI using your ChatGPT allowance. Project{" "}
              <strong>{project.title}</strong> · Branch{" "}
              <strong>{branch || "Unspecified"}</strong>.
            </p>
            <pre>{prompt}</pre>
            {files.map((f) => (
              <div key={f.name}>
                <strong>{f.name}</strong>
                <pre>{f.text}</pre>
              </div>
            ))}
            <p>
              {files.length} file(s) · {size} bytes.{" "}
              {job && "Codex also sees prior turns in this conversation. "}Check
              for secrets or personal data. No repository writes.
            </p>
            <div className="row">
              <button disabled={waiting} onClick={() => preview(false)}>
                Edit
              </button>
              <button
                className="primary"
                disabled={!canStart}
                onClick={() => void act("start")}
              >
                <Play />
                Approve &amp; run once
              </button>
            </div>
          </div>
        ) : (
          <div className="code-compose">
            <Files
              files={files}
              onChange={attach}
              disabled={waiting || running}
            />
            <label>
              {follow ? "Continue conversation" : "Coding prompt"}
              <textarea
                aria-label="Coding prompt"
                rows={3}
                spellCheck={false}
                disabled={waiting || running}
                maxLength={8000}
                value={prompt}
                placeholder={
                  follow ? "Ask a follow-up…" : "Ask Codex about your code…"
                }
                onChange={(e) => write(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    inspect();
                  }
                }}
              />
            </label>
            <div className="between">
              <label className="code-picker">
                <Paperclip />
                Attach source text
                <input
                  type="file"
                  multiple
                  disabled={waiting || running}
                  accept=".ts,.tsx,.js,.jsx,.mjs,.css,.html,.py,.go,.rs,.java,.md,.txt,.sql,.json,.c,.cpp,.cs"
                  onChange={(e) => {
                    const selected = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    if (selected.length) void read(selected);
                  }}
                />
              </label>
              <small>
                {files.length}/4 · {size}/24000 B
              </small>
              <button
                className="primary"
                disabled={!prompt.trim() || waiting || running}
                onClick={inspect}
              >
                Review request
              </button>
            </div>
          </div>
        )}
        <p role="status">{message}</p>
        <p className="code-hint">
          {running
            ? "Keep this tab open. The turn stops after two minutes or 30 seconds without a status check."
            : "Each run checks your Codex sign-in and allowance. This chat clears after 10 minutes of inactivity."}
        </p>
        {desktop && (
          <details>
            <summary>Connection help</summary>
            <p>
              Use the Windows PC with WILL OS Codex running in the tray. Allow
              local network access for this site if your browser asks. Sign in
              through the official Codex app with ChatGPT. An idle session may
              ask for your WILL OS password before a turn.
            </p>
            <p>
              Files stay on this PC until you approve sending a copy. The
              companion can suggest changes. It cannot edit your repository, run
              a shell or deploy.
            </p>
            <a href={address} target="_blank" rel="noopener noreferrer">
              Manual companion on port 4178 <ExternalLink />
            </a>
          </details>
        )}
      </div>
    </div>
  );
}
