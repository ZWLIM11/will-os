import { z } from "zod";
import { canSync, row, type Row, type SyncDevice } from "./store";

const endpoint = "/api/workspace-sync";
const limit = 1024 * 1024;
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
const encode = new TextEncoder();
const decode = new TextDecoder("utf-8", { fatal: true });
const schema = z
  .array(row)
  .max(30000)
  .refine(
    (rows) =>
      new Set(rows.map((entry) => entry.id)).size === rows.length &&
      rows.every(canSync),
  );
export const createSyncCode = () =>
  hex(crypto.getRandomValues(new Uint8Array(32)));
export async function importSyncCode(value: string) {
  const code = value.trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(code))
    throw new Error("Enter the full sync code.");
  const bytes = new Uint8Array(
    code.match(/../g)!.map((byte) => parseInt(byte, 16)),
  );
  return crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

function parameters(revision: number, iv: Uint8Array<ArrayBuffer>) {
  return {
    name: "AES-GCM",
    iv,
    additionalData: encode.encode("WILL OS sync v1/" + revision),
  };
}

export async function syncRequest(
  method: "HEAD" | "GET" | "PUT",
  signal: AbortSignal,
  revision?: number,
  body?: ArrayBuffer,
) {
  const response = await fetch(endpoint, {
    method,
    signal,
    cache: "no-store",
    body,
    credentials: "same-origin",
    headers:
      revision === undefined
        ? undefined
        : {
            "If-Match": '"' + revision + '"',
            "Content-Type": "application/octet-stream",
          },
  });
  if (response.status === 412)
    throw new Error("Sync changed on another device. Retrying shortly.");
  if (!response.ok)
    throw new Error(
      response.status === 401
        ? "Sign in again to resume sync."
        : "Sync is temporarily unavailable. Your records are saved here.",
    );
  const tag = /^"(0|[1-9][0-9]{0,9})"$/.exec(
    response.headers.get("ETag") ?? "",
  );
  if (!tag) throw new Error("Sync revision is unavailable.");
  return { response, revision: Number(tag[1]) };
}

export async function openRemote(key: CryptoKey, signal: AbortSignal) {
  const { response, revision } = await syncRequest("GET", signal);
  if (!revision) return { revision, rows: [] as Row[] };
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.length > limit || bytes.length < 30)
    throw new Error("Invalid sync file.");
  let clear: ArrayBuffer;
  try {
    clear = await crypto.subtle.decrypt(
      parameters(revision, bytes.slice(0, 12)),
      key,
      bytes.slice(12),
    );
  } catch {
    throw new Error("This sync code could not unlock the cloud copy.");
  }
  return { revision, rows: schema.parse(JSON.parse(decode.decode(clear))) };
}

export async function publishRows(
  rows: Row[],
  key: CryptoKey,
  revision: number,
  signal: AbortSignal,
) {
  const content = encode.encode(JSON.stringify(schema.parse(rows)));
  if (content.byteLength + 28 > limit)
    throw new Error(
      "The sync copy exceeds 1 MiB. Your records remain on this device.",
    );
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    parameters(revision + 1, iv),
    key,
    content,
  );
  const payload = new Uint8Array(iv.length + cipher.byteLength);
  payload.set(iv);
  payload.set(new Uint8Array(cipher), iv.length);
  return (await syncRequest("PUT", signal, revision, payload.buffer)).revision;
}

export async function fingerprints(rows: Row[]) {
  const entries = await Promise.all(
    rows.map(async ({ id, kind, updated, v }) => {
      const data = JSON.stringify([
        kind,
        updated,
        Object.keys(v)
          .sort()
          .map((field) => [field, v[field]]),
      ]);
      const digest = await crypto.subtle.digest("SHA-256", encode.encode(data));
      return [id, hex(new Uint8Array(digest))] as const;
    }),
  );
  return Object.fromEntries(entries) as SyncDevice["baseline"];
}

export type Conflict = { id: string; local?: Row; cloud?: Row };
export type Resolution = "local" | "cloud";

export function mergeRows(
  local: Row[],
  cloud: Row[],
  base: SyncDevice["baseline"],
  localPrints: SyncDevice["baseline"],
  cloudPrints: SyncDevice["baseline"],
  choices: Record<string, Resolution> = {},
) {
  const left = new Map(local.map((record) => [record.id, record]));
  const right = new Map(cloud.map((record) => [record.id, record]));
  const rows: Row[] = [];
  const conflicts: Conflict[] = [];
  for (const id of new Set([...left.keys(), ...right.keys()])) {
    const a = localPrints[id],
      b = cloudPrints[id];
    const takeLocal = a === b || b === base[id] || choices[id] === "local";
    const takeCloud = a === base[id] || choices[id] === "cloud";
    if (!takeLocal && !takeCloud) {
      conflicts.push({ id, local: left.get(id), cloud: right.get(id) });
      continue;
    }
    const chosen = takeLocal ? left.get(id) : right.get(id);
    if (chosen) rows.push(chosen);
  }
  return { rows, conflicts };
}
