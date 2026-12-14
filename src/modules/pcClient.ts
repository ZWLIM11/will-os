// The loopback-only Worker test must never contact a real installed companion.
const endpoint =
  "http://127.0.0.1:" +
  (globalThis.location?.hostname === "127.0.0.1" ? 4287 : 4179) +
  "/v1/codex";
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join("");
// Scoped to this mounted workspace. No bearer grant or channel in browser storage.
export function bridgeVersion(data: { protocol?: unknown }) {
  if (data?.protocol !== undefined && data.protocol !== 1)
    throw Error("protocol");
  return data?.protocol === 1 ? "v1" : "v1 endpoint · legacy response";
}
export function pcClient(onVersion: (label: string) => void) {
  const channel = hex(crypto.getRandomValues(new Uint8Array(32)));
  let lease = 0;
  return async (body: { action: string }) => {
    let ticket: string | undefined;
    const started = performance.now();
    if (body.action !== "status" || started >= lease) {
      const bytes = new TextEncoder().encode(JSON.stringify([channel, body]));
      const binding = hex(
        new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      );
      const grant = await fetch("/auth/pc", {
        method: "POST",
        body: new URLSearchParams({ purpose: body.action, binding }),
        cache: "no-store",
        credentials: "same-origin",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      });
      if (!grant.ok) throw Error(grant.status === 428 ? "428" : "owner");
      ticket = (await grant.json()).ticket;
      if (!ticket || !/^[\w-]{43}$/.test(ticket)) throw Error("owner");
    }
    const response = await fetch(endpoint, {
      method: "POST",
      body: JSON.stringify({ channel, body, ticket }),
      cache: "no-store",
      redirect: "error",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json", "X-Will-Intent": "codex" },
      signal: AbortSignal.timeout(25000),
    }).catch(async (error) => {
      const permission = await navigator.permissions
        ?.query({ name: "local-network-access" as PermissionName })
        .catch(() => undefined);
      if (permission?.state === "denied") throw Error("permission");
      throw error;
    });
    if (!response.ok) {
      lease = 0;
      throw Error(response.status === 428 ? "bridge" : String(response.status));
    }
    const data = await response.json();
    lease = 0;
    const version = bridgeVersion(data);
    if (
      !Number.isInteger(data.ttl) ||
      data.ttl < 0 ||
      data.ttl > 20000 ||
      !("job" in data)
    )
      throw Error("bridge");
    onVersion(version);
    lease = started + data.ttl - 3000;
    return data.job;
  };
}
