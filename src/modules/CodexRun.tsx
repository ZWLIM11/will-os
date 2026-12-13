import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Play,
  Square,
  ShieldCheck,
} from "lucide-react";
import { useFresh } from "../app/Session";
import { download, type Values, type Row } from "../database/store";
import { redact } from "./codexModel";
import "./codex.css";

type Source = { name: string; text: string };
type Job = {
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
async function send(body: object) {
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
function errorText(e: unknown) {
  const code = e instanceof Error ? e.message : "";
  if (code === "409")
    return "The conversation changed or is busy in another window. Refresh status before continuing.";
  if (["400", "413", "422"].includes(code))
    return "Check the prompt, file names, size and sensitive content. No turn started.";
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
        warn(errorText(e));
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
            files,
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
      warn(errorText(e));
      if (!(e instanceof Error) || !["400", "422", "413"].includes(e.message))
        setReady(false);
      preview(false);
    } finally {
      wait(false);
    }
  }
  async function read(selected: File[]) {
    report("");
    attach([]);
    wait(true);
    try {
      if (
        selected.length > 4 ||
        selected.reduce((n, f) => n + f.size, 0) > 24000
      )
        throw Error();
      const result = await Promise.all(
        selected.map(async (file) => {
          const text = new TextDecoder("utf-8", { fatal: true }).decode(
            await file.arrayBuffer(),
          );
          if (redact(text) !== text || !text.trim() || text.includes("\0"))
            throw Error();
          return { name: file.name, text };
        }),
      );
      attach(result);
    } catch {
      report(
        "Choose up to four small UTF-8 source files without credentials or private paths. Maximum 24 KB combined.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <div className="codex-live">
      <section>
        <div className="between">
          <small>
            01 / {job?.followUp ? "Continue conversation" : "New request"}
          </small>
          <span className="chip">Read only</span>
        </div>
        <h2>{review ? "Review before sending" : "Ask Codex"}</h2>
        <p>
          <strong>{project.title}</strong> · {branch || "No branch specified"} ·
          Project labels only. No checkout access.
        </p>
        {!same && (
          <p role="alert">
            A different project has a conversation here. End that conversation
            or select its project.
          </p>
        )}
        {review ? (
          <>
            <pre>{prompt}</pre>
            {files.map((f) => (
              <div key={f.name}>
                <strong>{f.name}</strong>
                <pre>{f.text}</pre>
              </div>
            ))}
            <p>
              Send this request, the project and branch labels and{" "}
              {files.length} file(s) to OpenAI using your ChatGPT allowance.{" "}
              {job &&
                "Codex can see prior turns in this conversation. The latest answer will replace the displayed response."}{" "}
              Remove any secrets or personal data first.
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
          </>
        ) : (
          <>
            <fieldset disabled={!canStart}>
              {!!tasks.length && (
                <label>
                  Use a saved request
                  <select
                    value=""
                    onChange={(e) =>
                      write(
                        tasks.find((t) => t.id === e.target.value)?.v.request ||
                          "",
                      )
                    }
                  >
                    <option value="">Choose a local task</option>
                    {tasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.v.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Coding prompt
                <textarea
                  rows={6}
                  maxLength={8000}
                  value={prompt}
                  placeholder="Review this function and propose a patch with a test."
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <label>
                Attach source text · optional
                <input
                  type="file"
                  multiple
                  accept=".ts,.tsx,.js,.jsx,.mjs,.css,.html,.py,.go,.rs,.java,.md,.txt,.sql,.json,.c,.cpp,.cs"
                  onChange={(e) => {
                    const selected = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    void read(selected);
                  }}
                />
              </label>
              <p>
                Up to four files, 24 KB total. Only attach source you can share.
              </p>
              {files.map((f, i) => (
                <button
                  key={i}
                  onClick={() => attach(files.filter((_, n) => n !== i))}
                >
                  Remove {f.name}
                </button>
              ))}
              <button
                className="primary"
                disabled={!prompt.trim()}
                onClick={() => {
                  if (
                    redact(prompt) !== prompt ||
                    redact(project.title) !== project.title
                  ) {
                    report(
                      "Remove sensitive text or account paths before review.",
                    );
                    return;
                  }
                  report("");
                  preview(true);
                }}
              >
                Review request
              </button>
            </fieldset>
          </>
        )}
        <p role="status">{message}</p>
        <p>
          <ShieldCheck /> Uses ChatGPT sign-in. No API keys, shell, repository
          writes or deployment. Check usage and any extra credit settings in
          Codex.
        </p>
      </section>
      <section>
        <div className="between">
          <small>02 / Codex output</small>
          <button disabled={waiting} onClick={() => void refresh()}>
            Refresh status
          </button>
        </div>
        <h2 aria-live="polite">
          {!ready
            ? error
              ? "Disconnected"
              : "Checking companion"
            : (job?.status ?? "Ready for review")}
        </h2>
        {error && <p role="alert">{error}</p>}
        {job ? (
          <>
            <p>
              {job.project} · {job.branch} · Turn {job.count} / 8
            </p>
            <small>
              {job.model || "Local companion"} ·{" "}
              {new Date(job.updated).toLocaleTimeString("en-MY", {
                timeZone: "Asia/Kuala_Lumpur",
              })}{" "}
              MYT
            </small>
            <p>{job.note}</p>
            {running ? (
              <button
                disabled={waiting || job.status === "Stopping"}
                onClick={() => void act("stop")}
              >
                <Square />
                Stop turn
              </button>
            ) : (
              <button disabled={waiting} onClick={() => void act("clear")}>
                End conversation
              </button>
            )}
            {same && (
              <>
                <p>
                  {job.deltas} text updates ·{" "}
                  {running ? "Streaming complete lines" : "Latest response"}
                </p>
                {job.text && (
                  <pre className="codex-reply" tabIndex={0}>
                    {job.text}
                  </pre>
                )}
                {!!job.text && !running && (
                  <div className="row">
                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(job.text).then(
                          () => copy(true),
                          () =>
                            report(
                              "Clipboard unavailable. Select the response.",
                            ),
                        )
                      }
                    >
                      {copied ? <Check /> : <Copy />}
                      {copied ? "Copied" : "Copy reply"}
                    </button>
                    <button
                      onClick={() => download("codex-response.md", job.text)}
                    >
                      Save response
                    </button>
                  </div>
                )}
              </>
            )}
            {!running && !job.followUp && (
              <p>End this conversation to start a new one.</p>
            )}
          </>
        ) : (
          <p>
            Codex starts after your approval. The installed CLI verifies ChatGPT
            sign-in, tool restrictions and usage before each turn.
          </p>
        )}
        <p>
          Leave this panel open during a run. A turn closes after two minutes or
          30 seconds without a status check. The local conversation expires
          after ten minutes of inactivity.
        </p>
      </section>
    </div>
  );
}
