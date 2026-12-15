// Test-only policy model. No authentication endpoints, browser factors or live credentials.
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { it, expect } from "vitest";
import { Sessions } from "../server/sessions.mjs";

const hash = (v: string) => createHash("sha256").update(v).digest();
function simulatedOwner() {
  let now = 1_800_000_000_000;
  const sessions = new Sessions([], undefined, () => now);
  let factor = "",
    digest: Buffer | undefined;
  const failures: number[] = [];
  function invalidate() {
    for (const s of sessions.records) s.absolute = now;
    sessions.commit();
  }
  function replace(verifiedId: string) {
    const paper = randomBytes(20).toString("base64url");
    digest = hash(paper);
    factor = verifiedId;
    invalidate();
    return paper;
  }
  return {
    sessions,
    advance: (ms: number) => {
      now += ms;
    },
    enroll(token: string, verifiedId: string, currentFactor: string) {
      const row = sessions.find(token);
      if (
        !row ||
        now - row.verified > 300000 ||
        !verifiedId ||
        factor !== currentFactor
      )
        throw Error("Denied");
      return replace(verifiedId);
    },
    // Trusted outcomes from a simulated password verifier and new factor ceremony.
    // Never accept these as arguments from an HTTP request.
    recover(passwordVerified: boolean, paper: string, newVerifiedId: string) {
      while (failures.length && failures[0] <= now - 900000) failures.shift();
      if (failures.length >= 5) throw Error("Wait");
      if (
        !digest ||
        !passwordVerified ||
        !newVerifiedId ||
        newVerifiedId === factor ||
        !timingSafeEqual(hash(paper), digest)
      ) {
        failures.push(now);
        throw Error("Denied");
      }
      failures.length = 0;
      return replace(newVerifiedId);
    },
  };
}
it("requires recent proof and a verified replacement, invalidates old sessions and consumes offline recovery once", () => {
  const owner = simulatedOwner();
  const previous = owner.sessions.login("").token;
  owner.advance(300001);
  expect(() => owner.enroll(previous, "A", "")).toThrow();
  const other = owner.sessions.login("", true).token;
  const paper = owner.enroll(other, "A", "");
  for (const token of [previous, other])
    expect(owner.sessions.find(token)).toBeUndefined();
  const device = owner.sessions.login("").token;
  expect(() => owner.enroll(device, "B", "")).toThrow();
  expect(() => owner.recover(false, paper, "B")).toThrow();
  expect(() => owner.recover(true, paper, "")).toThrow();
  expect(() => owner.recover(true, paper, "A")).toThrow();
  expect(owner.sessions.find(device)).toBeTruthy();
  const replacement = owner.recover(true, paper, "B");
  expect(owner.sessions.find(device)).toBeUndefined();
  expect(() => owner.recover(true, paper, "C")).toThrow();
  expect(owner.recover(true, replacement, "C")).not.toEqual(replacement);
});
it("limits simulated owner recovery across sessions without changing enrollment", () => {
  const owner = simulatedOwner();
  const paper = owner.enroll(owner.sessions.login("").token, "first", "");
  for (let i = 0; i < 5; i++)
    expect(() => owner.recover(true, "wrong", "new")).toThrow("Denied");
  owner.sessions.login("");
  expect(() => owner.recover(true, paper, "new")).toThrow("Wait");
  owner.advance(900000);
  expect(owner.recover(true, paper, "new")).toBeTruthy();
});

// No redirect or network request. A confidential authorization-code adapter
// would store a per-owner ceremony on the server and consume it atomically.
it("binds the simulated calendar return to one session, purpose, short window and PKCE verifier", () => {
  const pending = new Map<
    string,
    { session: string; until: number; verifier: string }
  >();
  let now = Date.now();
  function begin(session: string) {
    const state = randomBytes(32).toString("base64url");
    const verifier = randomBytes(32).toString("base64url");
    pending.set(state, { session, until: now + 300000, verifier });
    return {
      state,
      code_challenge_method: "S256",
      code_challenge: hash(verifier).toString("base64url"),
      redirect_uri: "https://calendar.invalid/calendar/return",
    };
  }
  function consume(state: string, session: string, path: string) {
    const request = pending.get(state);
    if (
      !request ||
      request.session !== session ||
      request.until <= now ||
      path !== "/calendar/return"
    )
      throw Error("Denied");
    pending.delete(state);
    return request.verifier;
  }
  const flow = begin("first"),
    path = "/calendar/return";
  expect(JSON.stringify(flow)).not.toContain("verifier");
  expect(() => consume("invalid", "first", path)).toThrow();
  expect(() => consume(flow.state, "second", path)).toThrow();
  expect(() => consume(flow.state, "first", "/other")).toThrow();
  expect(
    hash(consume(flow.state, "first", path)).toString("base64url"),
  ).toEqual(flow.code_challenge);
  expect(() => consume(flow.state, "first", path)).toThrow();
  const stale = begin("first");
  now += 300000;
  expect(() => consume(stale.state, "first", path)).toThrow();
});
