import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { CodexRoom } from "./codex-room.mjs";

export const site = "https://will-os.limziwei2004.workers.dev";
const hash = (value) => createHash("sha256").update(value).digest("hex");
async function claim(fields) {
  const response = await fetch(site + "/auth/pc-claim", {
    method: "POST",
    headers: { "X-Will-Intent": "claim" },
    body: new URLSearchParams(fields),
    redirect: "error",
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) return null;
  return response.json();
}

// Only this listener is packaged for Windows. There is no filesystem or IPC proxy.
export function bridge({
  room = new CodexRoom(),
  origin = site,
  port = 4179,
  redeem = claim,
  now = Date.now,
} = {}) {
  const leases = new Map();
  const sweep = () => {
    for (const [key, entry] of leases)
      if (entry.until <= now()) leases.delete(key);
    room.tick(() => true);
  };
  const server = createServer(async (req, res) => {
    const send = (code, value = null) => {
      res.writeHead(code, {
        "Cache-Control": "no-store",
        "Content-Type": "application/json",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      });
      res.end(value ? JSON.stringify(value) : "");
    };
    try {
      if (
        req.headers.host !== "127.0.0.1:" + port ||
        req.url !== "/v1/codex" ||
        req.headers.origin !== origin ||
        req.headers.cookie ||
        req.headers.authorization
      )
        return send(403);
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      if (req.method === "OPTIONS") {
        if (req.headers["access-control-request-method"] !== "POST")
          return send(403);
        res.setHeader("Access-Control-Allow-Methods", "POST");
        res.setHeader(
          "Access-Control-Allow-Headers",
          "content-type, x-will-intent",
        );
        res.setHeader("Access-Control-Max-Age", "300");
        return send(204);
      }
      if (
        req.method !== "POST" ||
        req.headers["x-will-intent"] !== "codex" ||
        req.headers["content-type"] !== "application/json"
      )
        return send(403);
      let size = 0;
      const raw = [];
      for await (const chunk of req) {
        if ((size += chunk.length) > 82000) return send(413);
        raw.push(chunk);
      }
      let input;
      try {
        input = JSON.parse(Buffer.concat(raw).toString());
      } catch {
        return send(400);
      }
      const { channel, body, ticket } = input ?? {};
      const purpose = body?.action;
      if (
        typeof channel !== "string" ||
        !/^[a-f0-9]{64}$/.test(channel) ||
        !["start", "stop", "clear", "status"].includes(purpose)
      )
        return send(400);
      sweep();
      const key = hash(channel);
      let access = leases.get(key);
      if (ticket) {
        if (typeof ticket !== "string" || !/^[\w-]{43}$/.test(ticket))
          return send(403);
        const start = now();
        const binding = hash(JSON.stringify([channel, body]));
        const proof = await redeem({ ticket, purpose, binding });
        if (
          !proof ||
          !/^[a-f0-9]{24}$/.test(proof.owner) ||
          !Number.isInteger(proof.ttl) ||
          proof.ttl <= 0 ||
          proof.ttl > 20000 ||
          start + proof.ttl <= now()
        )
          return send(403);
        access = { owner: proof.owner, until: start + proof.ttl };
        if (leases.size >= 32) leases.delete(leases.keys().next().value);
        leases.set(key, access);
      } else if (purpose !== "status" || !access || access.until <= now())
        return send(401);
      // A new verified login may reclaim an idle room after the old lease ends.
      const old = room.current;
      if (
        old &&
        old.owner !== access.owner &&
        purpose === "status" &&
        ![...leases.values()].some((x) => x.owner === old.owner) &&
        !["Checking", "Running", "Stopping"].includes(old.status)
      )
        room.reset();
      const result = room.handle(access.owner, body);
      if (result.error) return send(result.error);
      return send(200, {
        protocol: 1,
        job: result.job,
        ttl: Math.max(0, access.until - now()),
      });
    } catch {
      if (!res.headersSent) send(503);
    }
  });
  server.requestTimeout = 12000;
  server.headersTimeout = 8000;
  server.maxHeadersCount = 36;
  const timer = setInterval(sweep, 1000).unref();
  server.once("close", () => {
    clearInterval(timer);
    room.reset();
    leases.clear();
  });
  return server.listen(port, "127.0.0.1");
}
