import { test, expect, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { CodexRoom } from "../server/codex-room.mjs";
import {
  checkAccount,
  checkTools,
  requireAllowance,
  runtimeArgs,
  runtimeOptions,
  errorKind,
} from "../server/codex-runtime.mjs";

const request = () => ({
  action: "start",
  id: randomUUID(),
  previous: null,
  approve: true,
  project: "Fixture",
  branch: "test",
  prompt: "Review this",
  files: [],
});
const tick = () => new Promise((resolve) => setImmediate(resolve));
function harness() {
  let now = 100,
    notify;
  const client = {
    start: vi.fn(async () => notify("ready", "test-model")),
    interrupt: vi.fn(async () => {}),
    close: vi.fn(),
  };
  const closed = vi.fn();
  const open = vi.fn(async (emit, signal) => {
    signal.addEventListener("abort", closed);
    notify = emit;
    return client;
  });
  const room = new CodexRoom(open, () => now);
  const send = (body = { action: "status" }) => room.handle("test", body);
  return {
    room,
    open,
    send,
    client,
    closed,
    emit: (...args) => notify(...args),
    advance: (n) => {
      now += n;
      room.tick(() => true);
    },
  };
}
test("only ChatGPT, open allowance and disabled tools pass", async () => {
  const rpc = (result) => ({ request: async () => result });
  await checkAccount(rpc({ account: { type: "chatgpt" } }));
  for (const type of ["apiKey", "chatgptAuthTokens", null])
    await expect(checkAccount(rpc({ account: { type } }))).rejects.toThrow(
      "login",
    );
  for (const x of [
    { data: [{ runtimeStatus: "ready" }] },
    { data: [], nextCursor: "next" },
    { data: [{ runtimeStatus: "disabled", tools: { something: {} } }] },
  ])
    await expect(checkTools(rpc(x), "a")).rejects.toThrow("isolation");
  await checkTools(rpc({ data: [] }), "a");
  requireAllowance({ rateLimits: { primary: { usedPercent: 10 } } });
  for (const limits of [
    {},
    { primary: { usedPercent: 100 } },
    { secondary: { usedPercent: NaN } },
    { spendControlReached: true },
    { rateLimitReachedType: "limit" },
  ])
    expect(() => requireAllowance({ rateLimits: limits })).toThrow();
  expect(errorKind("usageLimitExceeded")).toBe("limit");
  expect(errorKind("unauthorized")).toBe("login");
  expect(runtimeArgs([])).toContain('forced_login_method="chatgpt"');
  expect(() => runtimeArgs(["x.y"])).toThrow();
  expect(runtimeOptions(".").shell).toBe(false);
  expect(Object.keys(runtimeOptions(".").env).join(" ")).not.toMatch(
    /key|token|codex|openai|secret/i,
  );
});
test("unsafe files, extra fields, missing consent and credentials cannot start a process", () => {
  const h = harness();
  for (const name of [
    "../file.ts",
    "C:\\private.js",
    "private-key.md",
    "auth.json",
    ".env",
    "credentials.txt",
  ])
    expect(h.send({ ...request(), files: [{ name, text: "x" }] }).error).toBe(
      400,
    );
  for (const patch of [
    { approve: false },
    { root: "." },
    { tool: "shell" },
    { prompt: "" },
    { prompt: "Token: synthetic" },
    { prompt: "x".repeat(8001) },
  ])
    expect(h.send({ ...request(), ...patch }).error).toBeTruthy();
  expect(h.open).not.toHaveBeenCalled();
});
test("stream is bounded, redacted and bound to one session and project", async () => {
  const h = harness(),
    first = request();
  h.send(first);
  h.send(first);
  expect(h.send(request()).error).toBe(409);
  await tick();
  expect(h.client.start).toHaveBeenCalledTimes(1);
  expect(h.room.handle("other", { action: "status" }).error).toBe(409);
  h.emit("delta", "First line\npassw");
  expect(h.send().job.text).toEqual("First line\n");
  h.emit("delta", "ord: test-marker\n");
  h.emit("completed");
  expect(h.send().job.text).not.toContain("test-marker");
  expect(h.send().job.followUp).toBe(true);
  const second = { ...request(), previous: first.id };
  expect(h.send({ ...second, project: "Other" }).error).toBe(409);
  h.send(second);
  await tick();
  expect(h.open).toHaveBeenCalledTimes(1);
  expect(h.client.start).toHaveBeenCalledTimes(2);
  h.emit("delta", "a".repeat(48001));
  expect(h.send().job.status).toBe("Failed");
  expect(h.closed).toHaveBeenCalledTimes(1);
  h.send({ action: "clear", id: second.id });
  expect(h.send(first).error).toBe(409);
});
test("stop is separate from confirmed interruption and lost acknowledgement", async () => {
  for (const confirmed of [true, false]) {
    const h = harness(),
      { id } = h.send(request()).job;
    await tick();
    expect(h.send({ action: "stop", id }).job.status).toBe("Stopping");
    expect(h.client.interrupt).toHaveBeenCalledOnce();
    if (confirmed) h.emit("interrupted");
    else h.advance(4100);
    expect(h.send().job.status).toBe(confirmed ? "Interrupted" : "Unconfirmed");
  }
});
test("disconnect, timeout, denial, revocation and early cancellation release the process", async () => {
  for (const reason of [
    "left",
    "timeout",
    "lost",
    "denied",
    "limit",
    "login",
    "revoked",
    "cancel",
  ]) {
    const h = harness(),
      { id } = h.send(request()).job;
    if (reason === "cancel") h.send({ action: "stop", id });
    else {
      await tick();
      if (reason === "left") h.advance(31000);
      else if (reason === "timeout")
        for (let i = 0; i < 6; i++) {
          h.send();
          h.advance(20000);
        }
      else if (reason === "revoked") h.room.tick(() => false);
      else h.emit(reason);
    }
    expect(h.closed).toHaveBeenCalledOnce();
    expect(h.send().job?.status).not.toBe("Running");
    if (reason === "revoked") expect(h.send().job).toBeNull();
  }
});

test("UTF-8 limits, allowance snapshots and no automatic retry", async () => {
  const h = harness();
  expect(
    h.send({
      ...request(),
      files: [{ name: "example.md", text: "界".repeat(8001) }],
    }).error,
  ).toBe(422);
  expect(h.open).not.toHaveBeenCalled();
  const input = {
    ...request(),
    files: [{ name: "example.md", text: "界".repeat(8000) }],
  };
  h.send(input);
  await tick();
  h.emit(
    "allowance",
    requireAllowance({
      rateLimits: {
        primary: { usedPercent: 27 },
        secondary: { usedPercent: 16 },
      },
    }),
  );
  expect(h.send().job.usage).toEqual([27, 16]);
  h.emit("limit");
  await tick();
  expect(h.send().job.status).toBe("Limit reached");
  expect(h.send(input).error).toBe(409);
  expect(h.client.start).toHaveBeenCalledTimes(1);
});
