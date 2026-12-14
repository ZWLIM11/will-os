import { z } from "zod";
import { kinds, snapshot, row, type Kind, type Row } from "./store";
const enc = new TextEncoder();
async function key(password: string, salt: Uint8Array<ArrayBuffer>) {
  if (password.length < 12) throw Error("Passphrase too short");
  const base = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
const current = z
  .strictObject({
    version: z.literal(2),
    created: z.iso.datetime(),
    coverage: z.array(z.enum(kinds)).min(1).max(kinds.length),
    rows: z.array(row).max(30000),
  })
  .refine(
    (p) =>
      new Set(p.coverage).size === p.coverage.length &&
      new Set(p.rows.map((r) => r.id)).size === p.rows.length &&
      p.rows.every((r) => p.coverage.includes(r.kind)),
  );
export const imageSchema = z.discriminatedUnion("version", [snapshot, current]);
export type BackupImage = z.infer<typeof imageSchema>;
export async function seal(rows: Row[], password: string, coverage?: Kind[]) {
  const bytes = enc.encode(
    JSON.stringify(
      imageSchema.parse({
        ...(coverage ? { version: 2, coverage } : { version: 1 }),
        created: new Date().toISOString(),
        rows,
      }),
    ),
  );
  if (bytes.length > 50000000) throw Error("Limit");
  return encryptBytes(bytes, password);
}
export async function encryptBytes(
  bytes: Uint8Array<ArrayBuffer>,
  password: string,
  additionalData?: Uint8Array<ArrayBuffer>,
) {
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, ...(additionalData ? { additionalData } : {}) },
    await key(password, salt),
    bytes,
  );
  return new Blob([salt, iv, data]);
}
export async function unseal(file: Blob, password: string) {
  if (file.size > 50000044 || file.size < 45) throw Error("Size");
  const clear = await decryptBytes(file, password);
  return imageSchema.parse(
    JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(clear)),
  );
}
export async function decryptBytes(
  file: Blob,
  password: string,
  additionalData?: Uint8Array<ArrayBuffer>,
) {
  const data = new Uint8Array(await file.arrayBuffer());
  return crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: data.slice(16, 28),
      ...(additionalData ? { additionalData } : {}),
    },
    await key(password, data.slice(0, 16)),
    data.slice(28),
  );
}
