import { randomBytes, createHash } from "node:crypto";
import { secure, blocked } from "./private.mjs";
export const cookieName = "__Host-will-owner";
const hour = 3600000;
const digest = (token) =>
  createHash("sha256")
    .update(token || "")
    .digest("hex");
const expiry = (s) => Math.min(s.absolute, s.last + 2 * hour);
export function sessionCookie(token = "", seconds = 0) {
  return (
    cookieName +
    "=" +
    token +
    "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" +
    seconds
  );
}
export function sessionReply(result) {
  if (result.error) return blocked(result.error);
  const response = secure(Response.json({ verified: true }));
  if (result.token)
    response.headers.set(
      "Set-Cookie",
      sessionCookie(result.token, result.seconds),
    );
  return response;
}
// All operations are synchronous inside the owner Durable Object. Reads never renew.
// Only display metadata survives revocation. Device IDs cannot authorize requests.
export class Sessions {
  constructor(records = [], save = () => {}, now = Date.now) {
    this.now = now;
    this.save = save;
    this.records = records;
  }
  find(token) {
    const hash = digest(token),
      time = this.now();
    return this.records.find((s) => s.hash === hash && expiry(s) > time);
  }
  info(token) {
    const entry = this.find(token);
    if (!entry) return { expires: 0 };
    const now = this.now();
    return {
      now,
      expires: expiry(entry),
      absolute: entry.absolute,
      id: entry.id,
      remember: entry.remember,
      devices: this.records
        .filter((s) => expiry(s) > now - 30 * 24 * hour)
        .map((s) => ({
          id: s.id,
          label: s.label,
          last: s.last,
          expires: expiry(s),
          active: !!s.hash && expiry(s) > now,
        })),
    };
  }
  commit() {
    const now = this.now();
    this.records = this.records
      .filter((s) => expiry(s) > now - 30 * 24 * hour)
      .slice(0, 20);
    for (const s of this.records) if (expiry(s) <= now) delete s.hash;
    this.save(this.records);
  }
  logout(token) {
    const current = this.find(token);
    if (current) {
      current.absolute = this.now();
      this.commit();
    }
  }
  issue(s) {
    const token = randomBytes(32).toString("base64url");
    s.hash = digest(token);
    s.rotated = this.now();
    s.last = this.now();
    this.commit();
    return {
      token,
      seconds: Math.max(0, Math.floor((expiry(s) - this.now()) / 1000)),
    };
  }
  login(previous, remember = false, label = "") {
    this.logout(previous);
    const s = {
      id: randomBytes(12).toString("hex"),
      label:
        label
          .replace(/[\p{C}]/gu, "")
          .trim()
          .slice(0, 40) || "My device",
      remember,
      verified: this.now(),
      absolute: this.now() + (remember ? 30 : 1) * 24 * hour,
    };
    this.records.unshift(s);
    return this.issue(s);
  }
  activity(token) {
    const s = this.find(token);
    if (!s) return { error: 401 };
    if (this.now() - s.rotated >= 15 * 60000) return this.issue(s);
    s.last = this.now();
    this.commit();
    return { token, seconds: Math.floor((expiry(s) - s.last) / 1000) };
  }
  // Only call after a fresh credential check. Concurrent rotations fail closed.
  confirm(token, target = "") {
    const s = this.find(token);
    if (!s) return { error: 401 };
    if (target) {
      if (
        target === s.id ||
        (target !== "others" && !this.records.some((row) => row.id === target))
      )
        return { error: 400 };
      for (const row of this.records)
        if (row !== s && (target === "others" || target === row.id))
          row.absolute = Math.min(row.absolute, this.now());
    }
    s.verified = this.now();
    return this.issue(s);
  }
}
