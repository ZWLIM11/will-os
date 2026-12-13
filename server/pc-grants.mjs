import { randomBytes, createHash } from "node:crypto";

// In-memory only. Eviction invalidates pending grants, never grants access.
// The Worker receives a salted commitment, never the reviewed prompt.
const hash = (value) => createHash("sha256").update(value).digest("hex");
export class PcGrants {
  pending = new Map();
  issue(book, token, purpose, binding) {
    const session = book.find(token);
    if (!session) return { error: 401 };
    if (
      !["status", "start", "stop", "clear"].includes(purpose) ||
      !/^[a-f0-9]{64}$/.test(binding)
    )
      return { error: 400 };
    const now = book.now();
    if (purpose === "start" && !(session.verified > now - 300000))
      return { error: 428 };
    for (const [key, grant] of this.pending)
      if (grant.until <= now) this.pending.delete(key);
    if (this.pending.size >= 64) return { error: 429 };
    const ticket = randomBytes(32).toString("base64url");
    this.pending.set(hash(ticket), {
      id: session.id,
      purpose,
      binding,
      until: now + 20000,
    });
    return { ticket };
  }
  redeem(book, ticket, purpose, binding) {
    const key = hash(ticket);
    const grant = this.pending.get(key);
    this.pending.delete(key);
    const now = book.now();
    if (
      !grant ||
      grant.until <= now ||
      purpose !== grant.purpose ||
      binding !== grant.binding
    )
      return { error: 403 };
    const s = book.records.find((v) => v.id === grant.id && v.hash);
    if (!s) return { error: 401 };
    const ttl = Math.min(20000, s.absolute - now, s.last + 7200000 - now);
    if (ttl <= 0 || (purpose === "start" && !(s.verified > now - 300000)))
      return { error: 401 };
    return { owner: s.id, ttl };
  }
}
