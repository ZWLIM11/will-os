/** One explicit synthetic test. No server, endpoint, path argument, personal files or arbitrary prompts. */
import { spawn, execFileSync } from "node:child_process";
import {
  mkdtempSync,
  realpathSync,
  lstatSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, relative, isAbsolute } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";

export function inside(root, requested) {
  const path = realpathSync(requested),
    diff = relative(realpathSync(root), path);
  if (
    diff.startsWith("..") ||
    isAbsolute(diff) ||
    lstatSync(requested).isSymbolicLink()
  )
    throw Error("Path denied");
  return path;
}
export function permits(result, root) {
  return (
    result?.sandbox?.type === "readOnly" &&
    result.sandbox.networkAccess === false &&
    result.modelProvider === "openai" &&
    result.approvalPolicy === "on-request" &&
    resolve(result.cwd) === resolve(root)
  );
}
export function decision(method) {
  if (method === "item/permissions/requestApproval")
    return { permissions: {}, scope: "turn" };
  if (
    method === "item/commandExecution/requestApproval" ||
    method === "item/fileChange/requestApproval"
  )
    return { decision: "decline" };
  return null;
}
export function outcome(status, matched) {
  if (status === "interrupted") return "Interrupted";
  if (status === "completed" && matched) return "Completed";
  return "Failed";
}
class Stdio {
  pending = new Map();
  serial = 0;
  closed = false;
  constructor(child, onEvent) {
    this.child = child;
    const close = () => {
      this.closed = true;
      for (const p of this.pending.values()) p.reject(Error("Disconnected"));
      this.pending.clear();
    };
    child.once("exit", close);
    child.once("error", close);
    child.stdin.on("error", close);
    createInterface({ input: child.stdout }).on("line", (line) => {
      if (line.length > 1000000) {
        child.kill();
        return;
      }
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        return;
      }
      const { id, method, params, result, error } = message;
      if (method && id !== undefined) {
        const refusal = decision(method);
        this.send(
          refusal
            ? { id, result: refusal }
            : { id, error: { code: -32601, message: "Operation denied" } },
        );
        console.log("Incoming request denied");
        return;
      }
      if (method) {
        onEvent(method, params);
        return;
      }
      const pending = this.pending.get(id);
      if (!pending) return;
      this.pending.delete(id);
      if (error)
        pending.reject(
          Error("Request failed " + pending.method + " " + Number(error.code)),
        );
      else pending.resolve(result);
    });
  }
  send(payload) {
    if (!this.closed)
      this.child.stdin.write(
        JSON.stringify({ jsonrpc: "2.0", ...payload }) + "\n",
      );
  }
  request(method, params) {
    if (this.closed) throw Error("Runtime disconnected");
    return new Promise((resolve, reject) => {
      const id = ++this.serial;
      this.pending.set(id, { resolve, reject, method });
      this.send({ id, method, params });
    });
  }
}
async function probe(blocked = []) {
  if (
    process.argv.length !== 3 ||
    process.argv[2] !== "--approve-synthetic-only"
  )
    throw Error("Explicit consent required");
  const root = realpathSync(mkdtempSync(join(tmpdir(), "will-synthetic-")));
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) =>
      /^(PATH|PATHEXT|SYSTEMROOT|WINDIR|COMSPEC|TEMP|TMP|APPDATA|LOCALAPPDATA|USERPROFILE|HOMEDRIVE|HOMEPATH|HOME|PROGRAMFILES|PROGRAMDATA|SYSTEMDRIVE)$/i.test(
        k,
      ),
    ),
  );
  const options = { cwd: root, windowsHide: true, env };
  const version = execFileSync("codex", ["--version"], {
    ...options,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
  if (version !== "codex-cli 0.177.4")
    throw Error("Review installed protocol version");
  execFileSync("git", ["init", "-q", "-b", "synthetic"], {
    ...options,
    stdio: "ignore",
  });
  const file = join(root, "fixture.txt");
  writeFileSync(file, "17 + 25", { flag: "wx" });
  const sample = readFileSync(inside(root, file), "utf8");
  if (sample !== "17 + 25") throw Error("Unexpected fixture");
  const flags = [
    "apps",
    "memories",
    "plugins",
    "hooks",
    "shell_tool",
    "multi_agent",
    "shell_snapshot",
    "remote_plugin",
  ];
  const args = [
    "app-server",
    "--stdio",
    ...blocked.flatMap((k) => ["-c", "mcp_servers." + k + ".enabled=false"]),
    ...flags.flatMap((f) => ["--disable", f]),
    ...[
      'model_provider="openai"',
      'forced_login_method="chatgpt"',
      "project_doc_max_bytes=0",
      'web_search="disabled"',
      'history.persistence="none"',
      "analytics.enabled=false",
      "feedback.enabled=false",
    ].flatMap((k) => ["-c", k]),
  ];
  const child = spawn("codex", args, {
    ...options,
    stdio: ["pipe", "pipe", "ignore"],
  });
  let threadId,
    turnId,
    eventCount = 0,
    text = "",
    finish,
    stop = false;
  const completed = new Promise((resolve) => {
    finish = resolve;
  });
  const api = new Stdio(child, (method, params) => {
    if (method === "item/agentMessage/delta") {
      eventCount++;
      text = (text + params.delta).slice(0, 128);
    }
    if (method === "turn/completed" && params.threadId === threadId)
      finish(params.turn.status);
  });
  child.on("exit", () => finish("lost"));
  const interrupt = () => {
    if (stop) return;
    stop = true;
    if (threadId && turnId)
      void api.request("turn/interrupt", { threadId, turnId }).catch(() => {});
    setTimeout(() => {
      finish("timeout");
      child.kill();
    }, 3000).unref();
  };
  const timer = setTimeout(interrupt, 90000);
  process.once("SIGINT", interrupt);
  try {
    await api.request("initialize", {
      clientInfo: {
        name: "will_synthetic_probe",
        title: "Synthetic check",
        version: "1.0.0",
      },
      capabilities: { experimentalApi: false },
    });
    api.send({ method: "initialized", params: {} });
    console.log("Initialized", version);
    const account = await api.request("account/read", { refreshToken: false });
    if (account.account?.type !== "chatgpt")
      throw Error("ChatGPT sign-in required");
    console.log("ChatGPT account mode confirmed");
    const connections = await api.request("mcpServerStatus/list", {
      limit: 100,
    });
    if (connections.nextCursor || !Array.isArray(connections.data))
      throw Error("External tools configured");
    if (connections.data.length && !blocked.length) {
      if (connections.data.some((t) => !/^[a-zA-Z0-9_-]{1,80}$/.test(t.name)))
        throw Error("External tools configured");
      console.log("Isolating configured connectors before task submission");
      child.stdin.end();
      child.kill();
      return probe(connections.data.map((t) => t.name));
    }
    const state = await api.request("thread/start", {
      cwd: root,
      modelProvider: "openai",
      approvalPolicy: "on-request",
      sandbox: "read-only",
      ephemeral: true,
      baseInstructions:
        "You are a synthetic arithmetic test. Do not use any tools. Respond with the requested short text only.",
      developerInstructions:
        "No tool, file, shell, network or external actions are permitted.",
    });
    if (!permits(state, root)) throw Error("Runtime restrictions unverified");
    threadId = state.thread.id;
    const checked = await api.request("mcpServerStatus/list", {
      limit: 100,
      threadId,
    });
    if (
      checked.nextCursor ||
      checked.data.some(
        (t) =>
          t.runtimeStatus !== "disabled" ||
          Object.keys(t.tools || {}).length ||
          t.resources?.length ||
          t.resourceTemplates?.length,
      )
    )
      throw Error("External tools configured");
    console.log("No enabled connectors");
    console.log("Ephemeral read-only thread confirmed");
    const { turn } = await api.request("turn/start", {
      threadId,
      input: [
        {
          type: "text",
          text:
            "Synthetic fixture " +
            sample +
            ". Reply with only WILL_ followed by the sum. No tools.",
        },
      ],
      approvalPolicy: "on-request",
      sandboxPolicy: { type: "readOnly", networkAccess: false },
    });
    turnId = turn.id;
    console.log("Submitted one synthetic turn");
    const status = await completed;
    console.log(
      outcome(status, text.trim() === "WILL_42"),
      "stream events",
      eventCount,
      "matched",
      text.trim() === "WILL_42",
    );
    if (status !== "completed" || text.trim() !== "WILL_42")
      process.exitCode = 1;
    if (readFileSync(inside(root, file), "utf8") !== sample)
      throw Error("Unexpected file change");
  } finally {
    clearTimeout(timer);
    process.removeListener("SIGINT", interrupt);
    child.stdin.end();
    setTimeout(() => child.kill(), 1500).unref();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  probe().catch((error) => {
    console.error(
      /^(Request failed [\w/]+ -?\d+|Disconnected|External tools configured|Runtime restrictions unverified|Review installed protocol version|ChatGPT sign-in required|Explicit consent required|Runtime disconnected)$/.test(
        error.message,
      )
        ? error.message
        : "Synthetic probe unavailable. No automatic retry.",
    );
    process.exitCode = 1;
  });
