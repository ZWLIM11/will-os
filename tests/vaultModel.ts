// Test-only prototype. Never bundle into an application entry point.
import { z } from "zod";
import { encryptBytes, decryptBytes } from "../src/database/crypto";
import { snapshot } from "../src/database/store";
const data = z.strictObject({
  records: snapshot,
  preferences: z.record(z.string(), z.string()),
});
type Data = z.infer<typeof data>;
const text = new TextEncoder();
const aad = (generation: number, role: string) =>
  text.encode("WILL/vault/1/" + generation + "/" + role);
const importDataKey = (bytes: ArrayBuffer) =>
  crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
async function stage(
  clear: Data,
  generation: number,
  unlock: string,
  rescue: string,
) {
  if (unlock === rescue) throw Error("Separate recovery material required");
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const payload = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad(generation, "body") },
    await importDataKey(raw.buffer),
    text.encode(JSON.stringify(data.parse(clear))),
  );
  const [normal, offline] = await Promise.all([
    encryptBytes(raw, unlock, aad(generation, "normal")),
    encryptBytes(raw, rescue, aad(generation, "offline")),
  ]);
  return { generation, iv, payload, normal, offline };
}
type Vault = Awaited<ReturnType<typeof stage>>;
function reader() {
  let version = 0;
  let current: Data | undefined;
  return {
    lock() {
      ++version;
      current = undefined;
    },
    read() {
      if (!current) throw Error("Locked");
      return current;
    },
    async unlock(v: Vault, role: "normal" | "offline", phrase: string) {
      const attempt = ++version;
      current = undefined;
      const raw = await decryptBytes(v[role], phrase, aad(v.generation, role));
      const body = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: v.iv,
          additionalData: aad(v.generation, "body"),
        },
        await importDataKey(raw),
        v.payload,
      );
      const next = data.parse(
        JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(body)),
      );
      if (attempt !== version) throw Error("Lock changed");
      current = next;
    },
  };
}
function sample() {
  const created = new Date().toISOString();
  return data.parse({
    records: {
      version: 1,
      created,
      rows: [
        {
          id: crypto.randomUUID(),
          updated: created,
          kind: "note",
          v: { title: "Synthetic notebook", body: "", date: "2026-12-15" },
        },
      ],
    },
    preferences: { zone: "Asia/Kuala_Lumpur" },
  });
}
export { stage, reader, sample, type Vault };
