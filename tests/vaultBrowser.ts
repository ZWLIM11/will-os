// Synthetic fixtures only. Never import in production builds.
import { reader, sample, stage, type Vault } from "./vaultModel";
import { kinds } from "../src/database/store";
import { seal, unseal } from "../src/database/crypto";

const bench = document.documentElement.dataset.benchmark === "true";
const name = bench
  ? "test-vault-bench-" + crypto.randomUUID()
  : "test-vault-only";
const view = reader();
const channel = new BroadcastChannel(name);
let disposed = false;
let epoch = 0;
let unlockedGeneration = 0;
let timeout: number | undefined;
function localLock() {
  epoch++;
  unlockedGeneration = 0;
  window.clearTimeout(timeout);
  view.lock();
}
channel.onmessage = localLock;
window.addEventListener("pagehide", localLock);
export function lock() {
  localLock();
  if (!disposed) channel.postMessage("lock");
}
export function locked() {
  try {
    view.read();
    return false;
  } catch {
    return true;
  }
}
let storage: Promise<IDBDatabase> | undefined;
function database() {
  return (storage ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("generations");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }));
}
async function active() {
  const db = await database();
  return new Promise<Vault | undefined>((resolve, reject) => {
    const tx = db.transaction("generations");
    // Wait for the read transaction to finish before closing or deleting a fixture.
    let value: Vault | undefined;
    tx.oncomplete = () => resolve(value);
    const table = tx.objectStore("generations");
    const head = table.get("active");
    head.onsuccess = () => {
      if (!head.result) return;
      const entry = table.get(head.result);
      entry.onsuccess = () => {
        value = entry.result;
      };
    };
    tx.onabort = () => reject(tx.error);
  });
}
async function commit(
  candidate: Vault,
  abort: boolean,
  attempt = epoch,
  freshImport = false,
) {
  const db = await database();
  return new Promise<boolean>((resolve, reject) => {
    const tx = db.transaction("generations", "readwrite");
    const table = tx.objectStore("generations");
    const head = table.get("active");
    head.onsuccess = () => {
      if (
        attempt !== epoch ||
        (freshImport
          ? head.result !== undefined
          : (head.result ?? 0) !== candidate.generation - 1)
      ) {
        tx.abort();
        return;
      }
      table.add(candidate, candidate.generation);
      table.put(candidate.generation, "active").onsuccess = () => {
        if (abort || attempt !== epoch) tx.abort();
      };
    };
    tx.onabort = () => (tx.error ? reject(tx.error) : resolve(false));
    tx.oncomplete = () => {
      lock();
      resolve(true);
    };
  });
}
export async function create(
  normal: string,
  offline: string,
  source = sample(),
) {
  const attempt = epoch;
  const copy = await unseal(
    await seal(source.records.rows, normal, [...kinds]),
    normal,
  );
  if (
    copy.version !== 2 ||
    copy.coverage.length !== kinds.length ||
    JSON.stringify(copy.rows) !== JSON.stringify(source.records.rows)
  )
    throw Error("Checkpoint");
  const candidate = await stage(source, 1, normal, offline);
  const check = reader();
  await check.unlock(candidate, "offline", offline);
  if (JSON.stringify(check.read()) !== JSON.stringify(source))
    throw Error("Readback");
  check.lock();
  return commit(candidate, false, attempt);
}
export async function open(role: "normal" | "offline", key: string) {
  localLock();
  const attempt = epoch;
  const current = await active();
  if (attempt !== epoch) throw Error("Lock changed");
  if (!current) throw Error("Missing");
  await view.unlock(current, role, key);
  if (attempt !== epoch) throw Error("Lock changed");
  unlockedGeneration = current.generation;
  timeout = window.setTimeout(lock, 300000);
  return view.read();
}
type FixtureData = ReturnType<typeof sample>;
export async function rotate(
  normal: string,
  offline: string,
  abort: boolean,
  revise?: (data: FixtureData) => FixtureData,
) {
  const attempt = epoch;
  const previous = await active();
  if (
    !previous ||
    previous.generation !== unlockedGeneration ||
    epoch !== attempt
  )
    throw Error("Stale");
  const source = revise ? revise(structuredClone(view.read())) : view.read();
  const candidate = await stage(
    source,
    previous.generation + 1,
    normal,
    offline,
  );
  const check = reader();
  await check.unlock(candidate, "normal", normal);
  if (JSON.stringify(check.read()) !== JSON.stringify(source))
    throw Error("Readback");
  check.lock();
  if (locked() || epoch !== attempt) throw Error("Locked");
  return commit(candidate, abort, attempt);
}
export async function exportCiphertext() {
  const current = await active();
  if (!current) throw Error("Missing");
  return {
    generation: current.generation,
    iv: [...current.iv],
    payload: [...new Uint8Array(current.payload)],
    normal: [...new Uint8Array(await current.normal.arrayBuffer())],
    offline: [...new Uint8Array(await current.offline.arrayBuffer())],
  };
}
export async function importCiphertext(
  data: Awaited<ReturnType<typeof exportCiphertext>>,
  paper: string,
) {
  const attempt = epoch;
  if (!Number.isSafeInteger(data.generation) || data.generation < 1)
    throw Error("Invalid generation");
  const candidate = {
    generation: data.generation,
    iv: new Uint8Array(data.iv),
    payload: new Uint8Array(data.payload).buffer,
    normal: new Blob([new Uint8Array(data.normal)]),
    offline: new Blob([new Uint8Array(data.offline)]),
  };
  const check = reader();
  await check.unlock(candidate, "offline", paper);
  check.lock();
  // A verified later generation can bootstrap an empty profile only.
  return commit(candidate, false, attempt, true);
}

export async function finishBenchmark() {
  if (!bench || disposed) throw Error("Fixture only");
  const current = await active();
  const db = await database();
  localLock();
  disposed = true;
  db.close();
  channel.close();
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    // A blocked delete can still complete once the browser releases the last handle.
    const deadline = window.setTimeout(
      () => reject(Error("Fixture cleanup blocked")),
      5000,
    );
    request.onsuccess = () => {
      clearTimeout(deadline);
      resolve();
    };
    request.onerror = () => {
      clearTimeout(deadline);
      reject(Error("Fixture cleanup failed"));
    };
  });
  if (!current) throw Error("Incomplete");
  return (
    current.payload.byteLength +
    current.iv.byteLength +
    current.normal.size +
    current.offline.size
  );
}

// A fixed marker and bounded slices isolate the exercise from normal backup readers.
const magic = "WILL-PRACTICE-33\n";
export async function releasePracticeFile() {
  if (!bench) throw Error("Fixture only");
  const v = await active();
  if (
    !v ||
    v.generation !== 1 ||
    v.iv.length !== 12 ||
    v.normal.size !== 76 ||
    v.offline.size !== 76
  )
    throw Error("Incomplete fixture");
  return new Blob([magic, v.iv, v.normal, v.offline, v.payload], {
    type: "application/octet-stream",
  });
}
export async function receivePracticeFile(
  file: Blob,
  key: string,
  abort: boolean,
  expected: ReturnType<typeof sample>,
) {
  if (
    !bench ||
    file.size < 200 ||
    file.size > 8000000 ||
    (await file.slice(0, magic.length).text()) !== magic
  )
    throw Error("Practice files only");
  const body = file.slice(magic.length);
  const candidate = {
    generation: 1,
    iv: new Uint8Array(await body.slice(0, 12).arrayBuffer()),
    normal: body.slice(12, 88),
    offline: body.slice(88, 164),
    payload: await body.slice(164).arrayBuffer(),
  };
  const check = reader(),
    attempt = epoch;
  await check.unlock(candidate, "offline", key);
  try {
    if (JSON.stringify(check.read()) !== JSON.stringify(expected))
      throw Error("Unexpected fixture");
  } finally {
    check.lock();
  }
  return commit(candidate, abort, attempt);
}
