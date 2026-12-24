import { DurableObject } from "cloudflare:workers";
import { blocked, secure } from "./private.mjs";

const maxBytes = 1024 * 1024;
const tag = (revision) => '"' + revision + '"';

export class WorkspaceSync extends DurableObject {
  read() {
    return this.ctx.storage.kv.get("snapshot") ?? { revision: 0, bytes: null };
  }
  revision() {
    return this.ctx.storage.kv.get("revision") ?? 0;
  }
  write(expected, bytes) {
    return this.ctx.storage.transactionSync(() => {
      if (this.revision() !== expected) return false;
      const revision = expected + 1;
      this.ctx.storage.kv.put("snapshot", { revision, bytes });
      this.ctx.storage.kv.put("revision", revision);
      return true;
    });
  }
}

async function readBytes(request) {
  if (!request.body || Number(request.headers.get("Content-Length")) > maxBytes)
    return null;
  const reader = request.body.getReader();
  const bytes = new Uint8Array(maxBytes);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return length >= 30 ? bytes.slice(0, length).buffer : null;
      if (length + value.length > maxBytes) {
        await reader.cancel();
        return null;
      }
      bytes.set(value, length);
      length += value.length;
    }
  } finally {
    reader.releaseLock();
  }
}

export async function sync(request, env, account, token) {
  const url = new URL(request.url);
  if (url.search) return blocked(400);
  const { method, headers } = request;
  if (!["GET", "HEAD", "PUT"].includes(method)) return blocked(405);
  if (!env.WORKSPACE_SYNC) return blocked(503);
  if (
    method === "PUT" &&
    (headers.get("Origin") !== url.origin ||
      ![null, "same-origin"].includes(headers.get("Sec-Fetch-Site")))
  )
    return blocked();
  if (!token || !(await account.stateFor(token)).expires) return blocked(401);
  const room = env.WORKSPACE_SYNC.getByName("owner");
  if (method === "PUT") {
    const match = /^"(0|[1-9][0-9]{0,9})"$/.exec(headers.get("If-Match") ?? "");
    if (!match || headers.get("Content-Type") !== "application/octet-stream")
      return blocked(400);
    const expected = Number(match[1]);
    const bytes = await readBytes(request);
    if (!bytes) return blocked(413);
    if (!(await account.stateFor(token)).expires) return blocked(401);
    if (!(await room.write(expected, bytes))) return blocked(412);
    return secure(
      new Response(null, { status: 204, headers: { ETag: tag(expected + 1) } }),
    );
  }
  const { revision, bytes } =
    method === "HEAD"
      ? { revision: await room.revision(), bytes: null }
      : await room.read();
  return secure(
    new Response(method === "GET" ? bytes : null, {
      status: revision ? 200 : 204,
      headers: {
        ETag: tag(revision),
        "Content-Type": "application/octet-stream",
      },
    }),
  );
}
