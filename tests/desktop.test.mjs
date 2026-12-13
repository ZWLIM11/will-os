import { test, expect, vi } from "vitest";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { Sessions } from "../server/sessions.mjs";
import { PcGrants } from "../server/pc-grants.mjs";
import { bridge } from "../server/pc-bridge.mjs";
import { CodexRoom } from "../server/codex-room.mjs";

const binding = "a".repeat(64);
test("desktop tickets require owner access, a specific request and a fresh confirmation for execution", () => {
  let time = 100000000;
  const book = new Sessions([], undefined, () => time),
    grants = new PcGrants();
  const { token } = book.login("");
  const issue = () => grants.issue(book, token, "start", binding).ticket;
  const use = (ticket) => grants.redeem(book, ticket, "start", binding);
  expect(grants.issue(book, "", "start", binding).error).toBe(401);
  expect(grants.issue(book, token, "anything", binding).error).toBe(400);
  const ticket = issue();
  expect(use(ticket)).toEqual({ owner: book.find(token).id, ttl: 20000 });
  expect(use(ticket).error).toBe(403);
  expect(grants.redeem(book, issue(), "start", "b".repeat(64)).error).toBe(403);
  expect(grants.redeem(book, issue(), "status", binding).error).toBe(403);
  const early = issue();
  time += 20001;
  expect(use(early).error).toBe(403);
  time += 300000;
  book.activity(token);
  expect(grants.issue(book, token, "start", binding).error).toBe(428);
  expect(grants.issue(book, token, "status", binding).ticket).toBeTruthy();
  const verified = book.confirm(token).token;
  const live = grants.issue(book, verified, "start", binding).ticket;
  book.logout(verified);
  expect(use(live).error).toBe(401);
});
test("only a bound Windows session can poll and a polling lease cannot start a task", async () => {
  const origin = "https://will.test",
    port = 4297;
  const open = vi.fn(),
    room = new CodexRoom(open);
  let clock = 1000;
  const channel = "2".repeat(64);
  const ticket = "a".repeat(43),
    body = { action: "status" };
  const hash = createHash("sha256")
    .update(JSON.stringify([channel, body]))
    .digest("hex");
  const redeem = vi.fn(async (proof) =>
    proof.binding === hash &&
    proof.purpose === "status" &&
    proof.ticket === ticket
      ? { owner: "3".repeat(24), ttl: 10000 }
      : null,
  );
  const app = bridge({ origin, room, port, redeem, now: () => clock });
  await once(app, "listening");
  try {
    expect(app.address().address).toBe("127.0.0.1");
    const post = async (message, from = origin, headers = {}) =>
      fetch("http://127.0.0.1:" + port + "/v1/codex", {
        method: "POST",
        headers: {
          origin: from,
          "Content-Type": "application/json",
          "X-Will-Intent": "codex",
          ...headers,
        },
        body: JSON.stringify(message),
      });
    const invalid = await post(
      { channel, body, ticket },
      "https://attacker.invalid",
    );
    expect(invalid.status).toBe(403);
    expect(invalid.headers.get("access-control-allow-origin")).toBeNull();
    expect(
      (await post({ channel, body, ticket }, origin, { Cookie: "owner=mock" }))
        .status,
    ).toBe(403);
    expect((await post({ channel, body })).status).toBe(401);
    expect(redeem).not.toHaveBeenCalled();
    const result = await post({ channel, body, ticket });
    expect(result.status).toBe(200);
    expect(result.headers.get("access-control-allow-origin")).toBe(origin);
    expect(result.headers.get("cache-control")).toBe("no-store");
    expect((await post({ channel, body })).status).toBe(200);
    expect((await post({ channel, body: { action: "start" } })).status).toBe(
      401,
    );
    expect(
      (await post({ channel, ticket, body: { action: "start" } })).status,
    ).toBe(403);
    expect(
      (await post({ channel, body: { action: "status", path: "." } })).status,
    ).toBe(400);
    clock += 10001;
    expect((await post({ channel, body })).status).toBe(401);
    expect(open).not.toHaveBeenCalled();
  } finally {
    app.closeAllConnections();
    app.close();
  }
});
