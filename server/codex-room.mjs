import { z } from "zod";
import { openCodex } from "./codex-runtime.mjs";
import { redact } from "../src/modules/codexSafety.mjs";

const source = z.strictObject({
  name: z
    .string()
    .regex(
      /^[a-zA-Z0-9_-][\w.-]{0,90}\.(ts|tsx|js|jsx|mjs|css|html|py|go|rs|java|md|txt|sql|json|c|cpp|cs)$/i,
    )
    .refine(
      (name) =>
        !name.includes("..") &&
        !/(credentials|passwd|password|token|secret|\.env|^auth\.|private[-_]?key)/i.test(
          name,
        ),
    ),
  text: z.string().min(1).max(24000),
});
const id = z.uuid();
const base = { id };
const request = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("status") }),
  z.strictObject({ action: z.literal("stop"), ...base }),
  z.strictObject({ action: z.literal("clear"), ...base }),
  z.strictObject({
    action: z.literal("start"),
    ...base,
    previous: id.nullable(),
    project: z.string().min(1).max(120),
    branch: z.string().max(120),
    prompt: z.string().min(1).max(8000),
    files: z.array(source).max(4),
    approve: z.literal(true),
  }),
]);
const messages = {
  login:
    "Sign in using ChatGPT in Codex on this computer. API key sessions cannot run here.",
  version: "Codex CLI version changed. Review the adapter before running.",
  isolation: "Tool or sandbox isolation could not be confirmed. No task sent.",
  limit: "Codex usage limit reached. Check your plan in Codex.",
  usage: "Could not verify available Codex usage. No task sent.",
  provider: "Codex could not complete this request. Check the official client.",
  lost: "Connection lost. Completion is unknown. No automatic retry.",
  denied: "A tool request was denied. This workspace accepts text only.",
  timeout: "Time limit reached. The local connection has closed.",
  left: "The active view disconnected. The local connection has closed.",
  length: "Output limit reached. Review the partial response.",
};
const busy = (status) => ["Checking", "Running", "Stopping"].includes(status);
export class CodexRoom {
  current;
  controller;
  client;
  seen = new Set();
  constructor(open = openCodex, now = Date.now) {
    this.open = open;
    this.now = now;
  }
  close() {
    this.controller?.abort();
    this.client = undefined;
    this.controller = undefined;
  }
  reset() {
    this.current = undefined;
    this.close();
  }
  // Called on logout, revocation, expiry, disconnect, timeout and process shutdown.
  tick(valid) {
    const job = this.current;
    if (!job) return;
    const now = this.now();
    if (!valid(job.owner) || now - job.updated > 10 * 60000)
      return this.reset();
    if (!busy(job.status)) return;
    if (job.status === "Stopping" && now - job.stopTime >= 4000)
      return this.finish("lost");
    if (now - job.viewed >= 30000) return this.finish("left");
    if (now - job.started >= 120000) return this.finish("timeout");
  }
  finish(key) {
    const job = this.current;
    if (!job || !busy(job.status)) return;
    job.updated = this.now();
    const complete = key === "completed" && !!job.text.trim();
    job.status = complete
      ? "Completed"
      : key === "interrupted"
        ? "Interrupted"
        : key === "limit"
          ? "Limit reached"
          : key === "lost"
            ? "Unconfirmed"
            : "Failed";
    job.note = complete
      ? "Response received. No files changed."
      : key === "interrupted"
        ? "Codex confirmed interruption."
        : Object.hasOwn(messages, key)
          ? messages[key]
          : messages.provider;
    if (!complete && key !== "interrupted") this.close();
  }
  receive(type, value, signal) {
    const job = this.current;
    if (signal.aborted || !job) return;
    if (type === "lost" && !busy(job.status)) {
      this.close();
      return;
    }
    if (!busy(job.status)) return;
    if (type === "allowance") {
      job.usage = value;
      return;
    }
    if (type === "ready") {
      if (job.status === "Stopping") return this.finish("lost");
      job.model = value;
      job.status = "Running";
      job.note = "ChatGPT sign-in verified. Sending this turn to Codex.";
    } else if (type === "delta") {
      if (job.status === "Stopping") return;
      job.text += value;
      job.deltas++;
      if (job.text.length > 48000) {
        job.text = job.text.slice(0, 48000);
        return this.finish("length");
      }
    } else return this.finish(type);
    job.updated = this.now();
  }
  async run(job, text) {
    if (!this.controller) this.controller = new AbortController();
    const signal = this.controller.signal;
    try {
      if (!this.client) {
        const client = await this.open(
          (type, value) => this.receive(type, value, signal),
          signal,
        );
        if (signal.aborted) {
          client.close();
          return;
        }
        this.client = client;
      }
      await this.client.start(text);
      if (this.current === job && job.status === "Stopping")
        this.interrupt(job);
    } catch (e) {
      if (!signal.aborted && this.current === job)
        this.finish(
          Object.hasOwn(messages, e.message) ? e.message : "provider",
        );
    }
  }
  interrupt(job) {
    if (!this.client || job.sentStop) return;
    job.sentStop = true;
    this.client.interrupt().catch(() => {
      if (this.current === job) job.sentStop = false;
    });
  }
  handle(owner, input) {
    const result = request.safeParse(input);
    if (!result.success) return { error: 400 };
    const p = result.data,
      last = this.current,
      now = this.now();
    if (last && last.owner !== owner) return { error: 409 };
    if (p.action === "start") {
      if (
        this.seen.has(p.id) ||
        this.seen.size >= 100 ||
        (last?.id ?? null) !== p.previous
      )
        return { error: 409 };
      if (
        last &&
        (busy(last.status) ||
          !this.client ||
          last.project !== p.project ||
          last.branch !== p.branch ||
          last.count >= 8)
      )
        return { error: 409 };
      const contents = [
        p.project,
        p.branch,
        p.prompt,
        ...p.files.flatMap((f) => [f.name, f.text]),
      ];
      if (
        !p.prompt.trim() ||
        contents.some(
          (t) =>
            redact(t) !== t ||
            /[\p{Cc}\p{Cf}]/u.test(t.replace(/[\n\t\r]/g, "")),
        ) ||
        new Set(p.files.map((f) => f.name.toLowerCase())).size !==
          p.files.length ||
        p.files.reduce((sum, f) => sum + Buffer.byteLength(f.text), 0) > 24000
      )
        return { error: 422 };
      const text = JSON.stringify({
        project: p.project,
        branch: p.branch,
        request: p.prompt,
        files: p.files,
      });
      this.seen.add(p.id);
      this.current = {
        owner,
        id: p.id,
        project: p.project,
        branch: p.branch,
        prompt: p.prompt,
        history: last
          ? [
              ...last.history,
              {
                id: last.id,
                prompt: last.prompt,
                text: redact(last.text),
                status: last.status,
                updated: last.updated,
              },
            ]
          : [],
        count: (last?.count ?? 0) + 1,
        status: "Checking",
        started: now,
        viewed: now,
        updated: now,
        note: "Checking ChatGPT sign-in, tools and allowance.",
        model: "",
        text: "",
        deltas: 0,
      };
      void this.run(this.current, text);
    } else if (p.action !== "status") {
      if (!last || last.id !== p.id) return { error: 409 };
      if (p.action === "clear") {
        if (busy(last.status)) return { error: 409 };
        this.reset();
      } else if (busy(last.status) && last.status !== "Stopping") {
        if (last.status === "Checking") {
          this.finish("lost");
          last.status = "Cancelled";
          last.note = "Cancelled before sending the turn.";
        } else {
          last.status = "Stopping";
          last.stopTime = now;
          last.updated = now;
          last.note = "Waiting for Codex to confirm interruption.";
          this.interrupt(last);
        }
      }
    }
    const job = this.current;
    if (!job) return { job: null };
    job.viewed = now;
    const {
      id,
      project,
      branch,
      status,
      note,
      model,
      updated,
      count,
      deltas,
      text,
    } = job;
    // Hold an unfinished trailing line while a sensitive value might still be streaming.
    const safe = busy(status)
      ? text.slice(0, text.lastIndexOf("\n") + 1)
      : text;
    return {
      job: {
        id,
        project,
        branch,
        status,
        note,
        model,
        updated,
        count,
        deltas,
        usage: job.usage,
        prompt: job.prompt,
        history: job.history,
        text: redact(safe),
        followUp: !!this.client && !busy(status) && count < 8,
      },
    };
  }
}
