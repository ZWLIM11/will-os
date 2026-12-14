// Offline proof of concept. Staged ciphertext lives in test memory only.
import { expect, it } from "vitest";
import { z } from "zod";
import {
  encryptBytes,
  decryptBytes,
  seal,
  unseal,
} from "../src/database/crypto";
import { kinds, snapshot } from "../src/database/store";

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
it("requires a verified complete backup before staging, reads a fresh device and rolls back an interrupted rotation", async () => {
  const source = sample(),
    phrase = crypto.randomUUID(),
    recovery = crypto.randomUUID();
  async function prepare(backup: Blob) {
    const copy = await unseal(backup, phrase);
    if (
      copy.version !== 2 ||
      copy.coverage.length !== kinds.length ||
      JSON.stringify(copy.rows) !== JSON.stringify(source.records.rows)
    )
      throw Error("Checkpoint");
    return stage(source, 1, phrase, recovery);
  }
  await expect(
    prepare(await seal(source.records.rows, phrase, ["note"])),
  ).rejects.toThrow("Checkpoint");
  const old = await prepare(
    await seal(source.records.rows, phrase, [...kinds]),
  );
  expect(new TextDecoder().decode(old.payload)).not.toContain(
    "Synthetic notebook",
  );
  const laptop = reader(),
    phone = reader();
  await laptop.unlock(old, "normal", phrase);
  await phone.unlock(structuredClone(old), "offline", recovery);
  expect(phone.read()).toEqual(laptop.read());
  const changed = crypto.randomUUID(),
    paper = crypto.randomUUID();
  const candidate = await stage(laptop.read(), 2, changed, paper);
  laptop.lock();
  expect(() => laptop.read()).toThrow("Locked");
  // Crash before pointer swap. Last verified generation is still readable.
  await laptop.unlock(old, "normal", phrase);
  expect(laptop.read()).toEqual(source);
  await expect(phone.unlock(candidate, "offline", recovery)).rejects.toThrow();
  await phone.unlock(candidate, "offline", paper);
  expect(phone.read()).toEqual(source);
  await laptop.unlock(candidate, "normal", changed);
  expect(laptop.read()).toEqual(source);
}, 20000);
it("rejects altered content, swapped roles, lost secrets, rollback label changes and late unlock after lock", async () => {
  const normal = crypto.randomUUID(),
    offline = crypto.randomUUID();
  const v = await stage(sample(), 1, normal, offline),
    test = reader();
  const broken = structuredClone(v);
  new Uint8Array(broken.payload)[0] ^= 1;
  for (const copy of [
    broken,
    { ...v, generation: 2 },
    { ...v, normal: v.offline },
  ]) {
    await expect(test.unlock(copy, "normal", normal)).rejects.toThrow();
    expect(() => test.read()).toThrow();
  }
  await expect(
    test.unlock(v, "offline", crypto.randomUUID()),
  ).rejects.toThrow();
  await expect(test.unlock(v, "normal", crypto.randomUUID())).rejects.toThrow();
  const late = test.unlock(v, "normal", normal);
  test.lock();
  await expect(late).rejects.toThrow("Lock changed");
  expect(() => test.read()).toThrow();
}, 20000);
