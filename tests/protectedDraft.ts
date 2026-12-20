// Browser experiment only. This module never reads the application database.
import { z } from "zod";
import { sample } from "./vaultModel";
import * as vault from "./vaultBrowser";

const slot = "WILL-DRAFT-LAB-34";
const schema = z.strictObject({
  format: z.literal(slot),
  id: z.uuid(),
  revision: z.int().positive(),
  language: z.literal("en-zh"),
  period: z.enum(["day", "week", "month"]),
  originalDate: z.iso.date(),
  title: z.string(),
  text: z.string().min(1),
  links: z.array(z.uuid()),
  metadata: z.strictObject({ label: z.string() }),
  attachments: z.array(
    z.strictObject({ name: z.string(), mime: z.string(), bytes: z.base64() }),
  ),
  expires: z.int().positive(),
});
type Data = ReturnType<typeof sample>;
export type Keys = { primary: string; recovery: string };
function extract(data: Data) {
  const raw = data.preferences[slot];
  if (raw === undefined) return undefined;
  const draft = schema.parse(JSON.parse(raw));
  if (draft.links.some((id) => !data.records.rows.some((row) => row.id === id)))
    throw Error("Missing link");
  return draft;
}
export async function seed({ primary, recovery }: Keys, expires: number) {
  const data = sample();
  data.preferences[slot] = JSON.stringify(
    schema.parse({
      format: slot,
      id: crypto.randomUUID(),
      revision: 1,
      language: "en-zh",
      period: "week",
      originalDate: "2024-03-04",
      title: "Fixture-only report 34",
      text: "Weekly progress 周报 · 私有草稿",
      links: [data.records.rows[0].id],
      metadata: { label: "Synthetic tag 34" },
      attachments: [
        {
          name: "练习.txt",
          mime: "text/plain",
          bytes: btoa("Disposable attachment 34"),
        },
      ],
      expires,
    }),
  );
  return vault.create(primary, recovery, data);
}
export async function load(
  role: "offline" | "normal",
  secret: string,
  now: number,
) {
  const data = await vault.open(role, secret);
  try {
    const value = extract(data);
    if (!value) return { state: "discarded" } as const;
    if (value.expires <= now)
      return { state: "expired", revision: value.revision } as const;
    return { state: "visible", value } as const;
  } catch (e) {
    vault.lock();
    throw e;
  }
}
type Change = { revision: number; now: number; abort?: boolean } & (
  { action: "edit"; text: string } | { action: "discard" | "expire" }
);
export function change({ primary, recovery }: Keys, request: Change) {
  return vault.rotate(primary, recovery, request.abort ?? false, (data) => {
    const draft = extract(data);
    if (!draft || draft.revision !== request.revision)
      throw Error("Stale editor");
    if (request.action === "edit") {
      if (request.now >= draft.expires) throw Error("Expired");
      data.preferences[slot] = JSON.stringify(
        schema.parse({
          ...draft,
          text: request.text,
          revision: draft.revision + 1,
        }),
      );
    } else {
      if (request.action === "expire" && request.now < draft.expires)
        throw Error("Active");
      delete data.preferences[slot];
    }
    return data;
  });
}
export const { exportCiphertext, importCiphertext, lock, locked } = vault;
// Inspect all fixture generations, including those retained for rollback.
export async function inspect() {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("test-vault-only");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  try {
    const tx = db.transaction("generations"),
      table = tx.objectStore("generations");
    const keys = table.getAllKeys(),
      all = table.getAll();
    const stores = [...db.objectStoreNames],
      indexes = [...table.indexNames];
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = reject;
    });
    const chunks: string[] = [];
    for (const value of all.result) {
      if (typeof value === "number") continue;
      const { normal, offline, iv, payload, ...others } = value;
      chunks.push(
        JSON.stringify(others),
        await normal.text(),
        await offline.text(),
        new TextDecoder().decode(payload),
        new TextDecoder().decode(iv),
      );
    }
    return {
      stores,
      indexes,
      keys: keys.result,
      chunks,
      local: localStorage.length,
      session: sessionStorage.length,
      caches: await caches.keys(),
      names: (await indexedDB.databases()).map((x) => x.name),
    };
  } finally {
    db.close();
  }
}
