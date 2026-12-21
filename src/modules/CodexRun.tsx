import { useEdits } from "../app/edits";
import { PendingTurn } from "../app/turn";
import { day } from "../app/prefs";
import { useContext, useEffect, useRef, useState } from "react";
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
import { save, download, type Values, type Row } from "../database/store";
import { redact } from "./codexModel";
import "./codex.css";

type Job = {
  usage?: number[];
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
export function handheld() {
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}
export function PhonePlan({
  tasks,
  project,
}: {
  tasks: Row[];
  project: Values;
}) {
  const editor = useRef<HTMLTextAreaElement>(null);
  const writing = useRef(false);
  const [saved, mark] = useState(false);
  const [saving, busy] = useState(false);
  const [draft, write] = useState(""),
    [message, say] = useState("");
  const dirty = !saved && !!draft;
  useEdits(dirty, saving);
  return (
    <section className="queue-review">
      <h2>Run on your paired Windows PC</h2>
      <p>
        Edit a plan here. Save here adds an unencrypted draft to this browser’s
        Tasks. Nothing runs or transfers automatically.
      </p>
      {tasks.length > 0 && (
        <label>
          Start from a task
          <select
            disabled={saving}
            value=""
            onChange={(e) => {
              const row = tasks.find((r) => r.id === e.target.value);
              if (
                row &&
                (!draft || confirm("Replace this draft with the task request?"))
              ) {
                write(row.v.request || row.v.title);
                mark(false);
                say("");
              }
            }}
          >
            <option value="" disabled>
              Choose a task
            </option>
            {tasks.map((t) => (
              <option value={t.id} key={t.id}>
                {t.v.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Coding prompt
        <textarea
          ref={editor}
          rows={7}
          readOnly={saving}
          autoComplete="off"
          value={draft}
          onChange={(e) => {
            mark(false);
            write(e.target.value);
            say("");
          }}
        />
      </label>
      <button
        disabled={saving || saved || !draft.trim()}
        onClick={async () => {
          if (writing.current) return;
          if (redact(draft) !== draft) {
            editor.current?.focus();
            say("Remove sensitive content before saving.");
            return;
          }
          writing.current = true;
          busy(true);
          try {
            await save("codexTask", {
              project: project.key,
              branch: project.branch || "",
              date: day(),
              status: "Draft",
              priority: "Normal",
              title: "Coding plan · " + day(),
              request: draft,
            });
            mark(true);
            say("Saved in Tasks on this browser. Nothing was sent.");
          } catch {
            editor.current?.focus();
            say("Could not save this plan. Your text is still here.");
          } finally {
            writing.current = false;
            busy(false);
          }
        }}
      >
        Save here
      </button>
      <button
        disabled={!draft.trim()}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(draft);
            say("Copied. Review it on your PC before approving a turn.");
          } catch {
            say("Select the text to copy it manually.");
          }
        }}
      >
        Copy prompt
      </button>
      <p role="status">{message || (dirty ? "Unsaved" : "")}</p>
    </section>
  );
}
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
  if (code === "permission")
    return "Local network access is blocked by your browser. Allow it for this site on the paired PC and refresh status.";
  if (code === "protocol" || code === "bridge")
    return "Companion response incompatible. Restart WILL OS Codex from Start, check companion updates and refresh status.";
  if (code === "428" && desktop)
    return "Verify your WILL OS session before approving another turn.";
  if (code === "409")
    return "The conversation changed or is busy in another window. Refresh status before continuing.";
  if (["400", "413", "422"].includes(code))
    return "Check the prompt, file names, size and sensitive content. No turn started.";
  if (desktop) {
    if (["403", "401", "owner"].includes(code))
      return "Connection expired. Refresh status or sign in to WILL OS again.";
    return "Windows companion unavailable. Check the WILL OS Codex tray icon and your browser’s local network permission, then refresh status. Check any pending turn before retrying.";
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
  const [protocol, version] = useState("Not checked");
  const [send] = useState(() => (desktop ? pcClient(version) : localSend));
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
  const pending = useContext(PendingTurn)!;
  const [uncertain, check] = useState(pending.current);
  const [unexpected, missing] = useState(false);
  useEdits(!!(prompt || files.length), waiting);
  const branch = project.branch || "";
  const running = active(job);
  const same = !job || (job.project === project.title && job.branch === branch);
  const requestText = JSON.stringify({
    project: project.title,
    branch,
    request: prompt,
    files: files.map(({ name, text }) => ({ name, text })),
  });
  const [approvedPreview, rememberPreview] = useState("");
  const reviewKey = JSON.stringify([job?.id ?? null, requestText]);
  const canStart =
    !uncertain &&
    !unexpected &&
    approvedPreview === reviewKey &&
    ready &&
    !waiting &&
    !running &&
    same &&
    (!job || job.followUp);
  async function refresh() {
    const current = ++sequence.current;
    try {
      const fresh: Job | null = await send({ action: "status" });
      if (current !== sequence.current) return;
      if (uncertain) {
        if (
          fresh?.id === uncertain ||
          fresh?.history?.some((t) => t.id === uncertain)
        ) {
          missing(false);
          write("");
          attach([]);
          report("Turn found. Review the result below.");
          pending.current = "";
          check("");
        } else {
          missing(true);
          rememberPreview("");
          report(
            "We cannot confirm whether it ran. A new turn could use allowance again.",
          );
        }
      }
      setJob(fresh?.id ? fresh : null);
      setReady(true);
      warn("");
    } catch (e) {
      if (current === sequence.current) {
        warn(
          uncertain
            ? "Status check unavailable. Turn outcome unknown. Check the companion connection and try again. No prompt was resent."
            : errorText(e, desktop),
        );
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
    if (uncertain || !running || waiting || !ready) return;
    const timer = setTimeout(() => void refresh(), 600);
    return () => clearTimeout(timer);
  }, [job, running, waiting, ready, uncertain]);
  async function act(action: "start" | "stop" | "clear") {
    if (
      waiting ||
      (action === "clear" && uncertain) ||
      (action === "start" && !canStart)
    )
      return;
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
      if (action === "start" && payload.id) pending.current = payload.id;
      let next;
      try {
        next = await send(payload);
      } catch (e) {
        if (!(e instanceof Error) || e.message !== "428" || action !== "start")
          throw e;
        pending.current = "";
        // A 428 is issued before processing any part of a turn.
        if (
          !(await verify("Confirm this Codex turn")) ||
          current !== sequence.current
        )
          return;
        pending.current = payload.id!;
        next = await send(payload);
      }
      if (current !== sequence.current) return;
      if (action === "start" && next?.id !== payload.id)
        throw Error("unconfirmed");
      if (action === "start") pending.current = "";
      setJob(next);
      setReady(true);
      if (action !== "stop") {
        preview(false);
        write("");
        attach([]);
      }
    } catch (e) {
      if (current !== sequence.current) return;
      if (
        action === "start" &&
        payload.id &&
        (!(e instanceof Error) ||
          ![
            "400",
            "401",
            "403",
            "409",
            "413",
            "422",
            "428",
            "permission",
            "owner",
          ].includes(e.message))
      ) {
        check(payload.id);
        rememberPreview("");
        warn(
          "Turn outcome unknown. Check last turn before approving another request. Nothing will be resent automatically.",
        );
      } else {
        if (action === "start") pending.current = "";
        warn(errorText(e, desktop));
      }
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
  const composerLocked = waiting || running || !!uncertain;
  function replacePrompt(next: string) {
    if (composerLocked || review || next === prompt) return;
    if (
      prompt &&
      !confirm("Replace the unsent prompt? Attached files will stay here.")
    )
      return;
    write(next);
  }
  function inspect() {
    if (!prompt.trim() || composerLocked || review) return;
    if (
      [
        prompt,
        project.title,
        branch,
        ...files.flatMap((f) => [f.name, f.text]),
      ].some((t) => redact(t) !== t) ||
      files.some((f) => !f.text.trim()) ||
      size > 24000
    ) {
      report(
        "Remove sensitive content or empty files. Keep source under 24 KB.",
      );
      return;
    }
    report("");
    rememberPreview(reviewKey);
    preview(true);
  }
  const heading = uncertain
    ? "Outcome unknown"
    : !ready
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
            {uncertain || job?.status === "Unconfirmed"
              ? "Check last turn"
              : "Refresh status"}
          </button>
          {job && !running && !uncertain && (
            <button
              disabled={waiting || review}
              onClick={() => {
                if (
                  (!prompt && !files.length) ||
                  confirm(
                    "End this conversation and discard the unsent prompt and attachments?",
                  )
                )
                  void act("clear");
              }}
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
          disabled={running || waiting || review || !!uncertain}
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
                disabled={composerLocked || review}
                onClick={() => replacePrompt(t.v.request || t.v.title)}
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
        {!uncertain && (
          <details className="queue-review">
            <summary>Missing a turn after reload?</summary>
            <p>
              The request ID stays in memory. If it’s gone, we can’t confirm
              whether it ran. A new turn could use allowance again. Check the
              current conversation on your PC before preparing a new request.
            </p>
            <button disabled={waiting || review} onClick={() => void refresh()}>
              Review recent activity
            </button>
            <p>
              Reads the companion’s current conversation only. No prompt will be
              sent.
            </p>
          </details>
        )}
        {uncertain && (
          <section className="queue-review">
            <strong>Outcome unknown</strong>
            <p>
              Check last turn only reads the companion’s status. No prompt will
              be sent.
            </p>
            <p>
              The prompt and attachments stay read-only until you resolve this
              turn.
            </p>
            {unexpected && (
              <button
                disabled={running || waiting}
                onClick={() => {
                  if (
                    confirm(
                      "The previous request may already have run. Prepare a separate new turn for manual review?",
                    )
                  ) {
                    rememberPreview("");
                    pending.current = "";
                    check("");
                    missing(false);
                    report(
                      "Review the request again before approving a new turn.",
                    );
                  }
                }}
              >
                Prepare a separate turn
              </button>
            )}
          </section>
        )}
        {error && <p role="alert">{error}</p>}
        {ready && job?.note.startsWith("Sign in") && (
          <p role="status">Sign in to Codex with ChatGPT on the paired PC.</p>
        )}
        {ready && job?.status === "Limit reached" && (
          <p role="status">
            Your Codex allowance has reached its limit. Check usage before
            another turn.
          </p>
        )}
        <details className="connection-check">
          <summary>Connection and usage</summary>
          <p>
            Workspace ·{" "}
            {desktop
              ? ready
                ? "Owner session checked"
                : "Verify sign-in if disconnected"
              : "Local pairing"}
            <br />
            Companion ·{" "}
            {ready
              ? desktop
                ? protocol
                : "Connected on this PC"
              : "Not confirmed"}
          </p>
          <p>
            ChatGPT ·{" "}
            {job?.model
              ? "Verified for this turn"
              : job?.note.startsWith("Sign in")
                ? "Sign-in required"
                : "Unknown until a turn is approved"}
            . Usage ·{" "}
            {job?.status === "Limit reached"
              ? "Limit reached"
              : job?.usage?.length
                ? "Before this turn, " +
                  job.usage.map((v) => v + "% used").join(" / ") +
                  " across reported windows"
                : "No verified reading"}
            .
          </p>
          <a
            target="_blank"
            rel="noreferrer"
            href="https://chatgpt.com/codex/settings/usage"
          >
            Check Codex usage ↗
          </a>
          <p>
            On the paired Windows PC, open WILL OS Codex from Start. Check the
            tray and browser’s local network permission. A phone cannot run this
            PC’s companion. Each turn requires your approval. No API key
            fallback or automatic resend.
          </p>
        </details>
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
                disabled={composerLocked}
                onClick={() =>
                  replacePrompt(
                    "Review the attached code. Explain the most important issue and propose a minimal fix.",
                  )
                }
              >
                <FileCode2 />
                Review code
              </button>
              <button
                disabled={composerLocked}
                onClick={() =>
                  replacePrompt(
                    "Help me debug this issue. Give the likely cause and a regression test.\n\n",
                  )
                }
              >
                <Bug />
                Debug
              </button>
              <button
                disabled={composerLocked}
                onClick={() =>
                  replacePrompt(
                    "Propose a unified diff for the attached source. Explain how to verify it.\n\nChange requested: ",
                  )
                }
              >
                <GitPullRequest />
                Draft a patch
              </button>
              <button
                disabled={composerLocked}
                onClick={() =>
                  replacePrompt(
                    "Using only the excerpts I attach from AGENTS.md, PROGRESS.md, CHANGELOG.md and the relevant plan, draft a checkpoint. Separate completed work, evidence, blockers, rollback and the exact next action. Flag missing context.",
                  )
                }
              >
                Draft checkpoint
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
            {!running && job.status !== "Completed" && (
              <p role="status">
                Incomplete turn. Review any partial text before using it. Check
                status before preparing a new request.
              </p>
            )}
            <p>
              {job.project} · {job.branch} · Turn {job.count} / 8 · {job.deltas}{" "}
              text updates
            </p>
            {!!job.text && !running && (
              <small>
                Response and chat downloads are unencrypted. Keep them private.
              </small>
            )}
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
                    confirm(
                      "Save the prompts and replies as an unencrypted file? Keep it private.",
                    ) &&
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
                  Save chat (plaintext)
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
            <p>
              Secret checks can miss sensitive content. Exclude credentials,
              personal information and employer data.
            </p>
            <details>
              <summary>
                Exact outgoing text ·{" "}
                {new TextEncoder().encode(requestText).length} UTF-8 bytes
              </summary>
              <pre>{requestText}</pre>
            </details>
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
            <Files files={files} onChange={attach} disabled={composerLocked} />
            <label>
              {follow ? "Continue conversation" : "Coding prompt"}
              <textarea
                aria-label="Coding prompt"
                rows={3}
                spellCheck={false}
                readOnly={!!uncertain}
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
                  disabled={composerLocked}
                  accept=".ts,.tsx,.js,.jsx,.mjs,.css,.html,.py,.go,.rs,.java,.md,.txt,.sql,.json,.c,.cpp,.cs"
                  onChange={(e) => {
                    const selected = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    if (selected.length) void read(selected);
                  }}
                />
              </label>
              <small>
                {files.length}/4 · {size}/24000 B{" "}
                <meter
                  aria-label="Source bytes"
                  min={0}
                  max={24000}
                  value={Math.min(size, 24000)}
                />
              </small>
              <button
                className="primary"
                disabled={!prompt.trim() || composerLocked}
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
            : "The companion uses ChatGPT sign-in. Check usage in your account. This chat clears after 10 minutes of inactivity."}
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
