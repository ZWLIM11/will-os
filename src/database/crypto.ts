import { snapshot, type Row } from "./store";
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
export async function seal(rows: Row[], password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const bytes = enc.encode(
    JSON.stringify(
      snapshot.parse({ version: 1, created: new Date().toISOString(), rows }),
    ),
  );
  if (bytes.length > 50000000) throw Error("Limit");
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await key(password, salt),
    bytes,
  );
  return new Blob([salt, iv, data]);
}
export async function unseal(file: Blob, password: string) {
  if (file.size > 50000044 || file.size < 45) throw Error("Size");
  const data = new Uint8Array(await file.arrayBuffer());
  const clear = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: data.slice(16, 28) },
    await key(password, data.slice(0, 16)),
    data.slice(28),
  );
  return snapshot.parse(JSON.parse(new TextDecoder().decode(clear)));
}
