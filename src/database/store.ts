import { remember, key, history } from "./deletion";
import { pref } from "../app/prefs";
import Dexie, { type Table } from "dexie";
import { useLiveQuery } from "dexie-react-hooks";
import { z } from "zod";
export const kinds = [
  "codexDoc",
  "codexPrompt",
  "codexRelease",
  "codexProject",
  "codexAudit",
  "codexTask",
  "place",
  "media",
  "receipt",
  "inventory",
  "workflow",
  "bookmark",
  "revision",
  "learning",
  "market",
  "conversation",
  "agent",
  "memory",
  "photo",
  "paper",
  "trip",
  "wardrobe",
  "decision",
  "snippet",
  "project",
  "skill",
  "prompt",
  "finance",
  "agenda",
  "quick",
  "fitness",
  "template",
  "journal",
  "note",
  "card",
  "document",
] as const;
export type Kind = (typeof kinds)[number];
export type Values = Record<string, string>;
import { validRecord } from "./validation";
export const row = z
  .strictObject({
    id: z.uuid(),
    kind: z.enum(kinds),
    updated: z.iso.datetime(),
    v: z
      .record(
        z.string().regex(/^[A-Za-z][\w ]{0,64}$/),
        z.string().max(6000000),
      )
      .refine(
        (v) =>
          Boolean(v.title?.trim()) && z.iso.date().safeParse(v.date).success,
      ),
  })
  .refine(validRecord);
export type Row = z.infer<typeof row>;
export const snapshot = z
  .strictObject({
    version: z.literal(1),
    created: z.iso.datetime(),
    rows: z.array(row).max(30000),
  })
  .refine((p) => new Set(p.rows.map((r) => r.id)).size === p.rows.length);
export type SyncDevice = {
  id: string;
  key: CryptoKey;
  revision: number;
  baseline: Record<string, string>;
};
const db = new Dexie("will-local-demo") as Dexie & {
  rows: Table<Row, string>;
  sync: Table<Omit<SyncDevice, "key"> & { key: CryptoKey | null }, string>;
};
db.version(1).stores({ rows: "id,kind,updated" });
db.version(2).stores({ sync: "" });
export async function readSyncDevice(): Promise<SyncDevice | undefined> {
  const saved = await db.sync.get("device");
  if (saved?.key) return { ...saved, key: saved.key };
}
export const unlinkSyncDevice = () => db.sync.update("device", { key: null });
export async function linkSyncDevice(key: CryptoKey) {
  await db.transaction("rw", db.sync, async () => {
    const saved = await db.sync.get("device");
    if (saved?.key) throw Error("This browser already has a connected device.");
    await db.sync.put(
      { revision: -1, baseline: {}, ...saved, id: crypto.randomUUID(), key },
      "device",
    );
  });
}

export async function acknowledgeSync(
  deviceId: string,
  previous: number,
  revision: number,
  baseline: SyncDevice["baseline"],
  signal: AbortSignal,
) {
  await db.transaction("rw", db.sync, async () => {
    const saved = await readSyncDevice();
    signal.throwIfAborted();
    if (saved?.id === deviceId && saved.revision === previous)
      await db.sync.put({ ...saved, revision, baseline }, "device");
  });
}

const localOnly = new Set<Kind>(["receipt", "photo", "paper", "document"]);
export const canSync = (entry: Row) => !localOnly.has(entry.kind);
export const readSyncRows = async () => (await readWorkspace()).filter(canSync);

export async function applySync(
  device: SyncDevice,
  expected: Row[],
  merged: Row[],
  remote: Pick<SyncDevice, "revision" | "baseline">,
  signal: AbortSignal,
) {
  await db.transaction("rw", db.rows, db.sync, async () => {
    const current = await readSyncDevice();
    signal.throwIfAborted();
    if (
      current?.id !== device.id ||
      current.revision !== device.revision ||
      !sameRows(expected, await readSyncRows())
    )
      throw new OutdatedReview();
    signal.throwIfAborted();
    const before = new Map(expected.map((entry) => [entry.id, entry]));
    const after = new Set(merged.map((entry) => entry.id));
    const removed = expected.filter((entry) => !after.has(entry.id));
    const changed = merged.filter((entry) => {
      const old = before.get(entry.id);
      return !old || !sameRow(old, entry);
    });
    // Reject ID collisions with file records excluded from sync.
    const inserted = changed.filter((entry) => !before.has(entry.id));
    if (
      (await db.rows.bulkGet(inserted.map((entry) => entry.id))).some(Boolean)
    )
      throw Error("Local record collision");
    signal.throwIfAborted();
    if (removed.length)
      await db.rows.bulkDelete(removed.map((entry) => entry.id));
    if (changed.length) await db.rows.bulkPut(changed);
    if (current.revision !== remote.revision)
      await db.sync.put({ ...current, ...remote }, "device");
  });
}
// Every Dexie commit, including peer writes that retain timestamps, invalidates the in-memory comparison.
let revision = 0;
const watchers = new Set<() => void>();
function invalidate() {
  revision++;
  watchers.forEach((fn) => fn());
}
Dexie.on("storagemutated", invalidate);
if (typeof window !== "undefined")
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) invalidate();
  });
export function subscribeWorkspace(fn: () => void) {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
}
export const workspaceRevision = () => revision;
export const readWorkspace = () => db.rows.toArray();
export function workspaceIndex(includeVersions: boolean) {
  return db.transaction("r", db.rows, async () => {
    const count = await db.rows.count();
    const rows: Pick<Row, "id" | "updated">[] = [];
    if (includeVersions) {
      await db.rows.orderBy("updated").eachKey((stamp, cursor) => {
        rows.push({ id: cursor.primaryKey, updated: String(stamp) });
      });
      if (rows.length !== count) throw Error("Incomplete index");
    }
    return { count, rows };
  });
}
async function queryRows(kind?: Kind | Kind[]) {
  const data = await (
    Array.isArray(kind)
      ? db.rows.where("kind").anyOf(kind)
      : kind
        ? db.rows.where({ kind })
        : db.rows
  ).toArray();
  return data.sort(
    (a, b) =>
      b.v.date.localeCompare(a.v.date) || b.updated.localeCompare(a.updated),
  );
}
export function useRows(kind?: Kind | Kind[]) {
  return useLiveQuery(() => queryRows(kind), [JSON.stringify(kind)], []);
}
// Presentation surfaces need to distinguish an empty table from a failed read.
export function useRowRead(kind?: Kind | Kind[]) {
  const read = useLiveQuery(async () => {
    try {
      return { rows: await queryRows(kind), failed: false };
    } catch {
      return { rows: [], failed: true };
    }
  }, [JSON.stringify(kind)]);
  return { rows: read?.rows ?? [], failed: read?.failed, loading: !read };
}
// A Creative Studio copy can never replace a row, even on an ID collision.
export async function addPhotoCopy(v: Values) {
  const record = row.parse({
    kind: "photo",
    v,
    id: crypto.randomUUID(),
    updated: new Date().toISOString(),
  });
  await db.rows.add(record);
  return record;
}
export async function save(
  kind: Kind,
  v: Values,
  id = crypto.randomUUID() as string,
) {
  const record = row.parse({ kind, v, id, updated: new Date().toISOString() });
  if (kind === "note") {
    await db.transaction("rw", db.rows, async () => {
      const previous = await db.rows.get(id);
      if (previous?.kind === "note" && previous.v.body !== v.body) {
        const revisions = (
          await db.rows
            .where({ kind: "revision" })
            .filter((r) => r.v.source === id)
            .toArray()
        ).sort((a, b) => b.updated.localeCompare(a.updated));
        if (revisions.length >= 10)
          await db.rows.bulkDelete(revisions.slice(9).map((x) => x.id));
        await save("revision", {
          title: previous.v.title,
          date: previous.v.date,
          source: id,
          body: previous.v.body,
          asof: previous.updated,
        });
      }
      await db.rows.put(record);
    });
  } else if (
    kind.startsWith("codex") &&
    kind !== "codexAudit" &&
    localStorage.getItem("will.codingAudit") === "true"
  ) {
    // The editor offers a retry on failure. Both rows must commit together.
    await db.transaction("rw", db.rows, async () => {
      await db.rows.put(record);
      await save("codexAudit", {
        title: "Saved " + kind,
        date: record.updated.slice(0, 10),
      });
    });
  } else await db.rows.put(record);
  return record;
}
export class UndoConflict extends Error {
  constructor(readonly reason: "changed" | "linked") {
    super(reason === "linked" ? "Linked record" : "Record changed");
  }
}
// Inside the undo transaction, preserve references created after the save.
async function ensureUnlinked(record: Row, predecessor?: string) {
  if (record.kind !== "agenda" && record.kind !== "note") return;
  const dependent = await db.rows
    .where("kind")
    .anyOf("journal", record.kind === "agenda" ? "agenda" : "revision")
    .filter((r) => {
      if (r.kind === "journal") return linkedIds(r).includes(record.id);
      if (r.kind === "revision") return r.v.source === record.id;
      return r.id !== predecessor && r.v.successor === record.id;
    })
    .first();
  if (dependent) throw new UndoConflict("linked");
}
export async function undoCreate(record: Row) {
  await db.transaction("rw", db.rows, async () => {
    const current = await db.rows.get(record.id);
    if (!current || !sameRow(current, record))
      throw new UndoConflict("changed");
    await ensureUnlinked(record);
    await db.rows.delete(record.id);
    Dexie.currentTransaction!.on("complete", () => remember([current]));
  });
}
export async function remove(r: Row) {
  if (!confirm("Delete this record permanently?")) return;
  try {
    const result = await db.transaction("rw", db.rows, async () => {
      const latest = await db.rows.get(r.id);
      if (!latest) return "gone";
      if (!sameRow(r, latest)) return "changed";
      if (
        r.kind === "codexProject" &&
        (await db.rows
          .filter((item) => item.v.project === (r.v.seed || r.id))
          .count())
      ) {
        return "linked";
      }
      const deleted = [r];
      if (r.kind === "note") {
        const revisions = await db.rows
          .where({ kind: "revision" })
          .filter((x) => x.v.source === r.id)
          .toArray();
        deleted.push(...revisions);
        await db.rows.bulkDelete(revisions.map((row) => row.id));
      }
      await db.rows.delete(r.id);
      Dexie.currentTransaction!.on("complete", () => remember(deleted));
    });
    if (result === "gone")
      alert("This record was already removed. Nothing else changed.");
    if (result === "linked")
      alert("Archive the project or remove its linked records first.");
    if (result === "changed") {
      const msg = "This record changed in another tab. Nothing was deleted.";
      if (!document.getElementById(r.id))
        alert(msg + " Review the latest version before deleting.");
      else if (confirm(msg + " Review the latest version?")) {
        const item = document.getElementById(r.id);
        if (item) {
          item.tabIndex = -1;
          item.focus();
          item.scrollIntoView({ block: "center" });
        }
      }
    }
  } catch {
    alert("Could not delete this record. Check storage and try again.");
  }
}
export function sameValues(a: Values, b: Values) {
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k])
  );
}
export function sameRow(a: Row, b: Row) {
  return (
    a.id === b.id &&
    a.updated === b.updated &&
    a.kind === b.kind &&
    sameValues(a.v, b.v)
  );
}
export function sameRows(a: Row[], b: Row[]) {
  const byId = new Map(a.map((r) => [r.id, r]));
  return (
    a.length === b.length &&
    b.every((r) => {
      const x = byId.get(r.id);
      return x && sameRow(x, r);
    })
  );
}

export class OutdatedReview extends Error {}
export async function applyRecovery(
  expected: Row[],
  result: Row[],
  writes: Row[],
  replaceAll: boolean,
  historySnapshot?: string,
  reviewedAt = Date.now(),
) {
  await db.transaction("rw", db.rows, async () => {
    if (!sameRows(expected, await db.rows.toArray()))
      throw new OutdatedReview();
    if (
      historySnapshot !== undefined &&
      (pref(key) !== historySnapshot ||
        history(historySnapshot, reviewedAt).length !==
          history(historySnapshot).length)
    )
      throw new OutdatedReview();
    if (replaceAll) await db.rows.clear();
    await db.rows.bulkPut(writes);
    if (!sameRows(result, await db.rows.toArray()))
      throw Error("Verification failed");
  });
}
export function download(name: string, value: string | Blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    typeof value === "string"
      ? new Blob([value], { type: "text/plain;charset=utf-8" })
      : value,
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export function safeCell(s: string) {
  return /^[\s\uFEFF]*[=+@\-＝＋－＠]/.test(s) ? "'" + s : s;
}
export async function sheet(
  data: (string | number)[][],
  format: string,
  name: string,
  tab = "Records",
) {
  const rows = data.map((r) =>
    r.map((c) => (typeof c === "number" ? c : safeCell(c))),
  );
  if (format === "CSV")
    download(
      name + ".csv",
      "\uFEFF" +
        rows
          .map((r) =>
            r.map((c) => '"' + String(c).replaceAll('"', '""') + '"').join(","),
          )
          .join("\r\n"),
    );
  else {
    const write = (await import("write-excel-file/browser")).default;
    download(name + ".xlsx", await write(rows, { sheet: tab }).toBlob());
  }
}
export function reconcile(local: Row[], incoming: Row[]) {
  const byId = new Map(local.map((r) => [r.id, r]));
  const additions: Row[] = [],
    conflicts: Row[] = [];
  for (const item of incoming) {
    const current = byId.get(item.id);
    if (!current) additions.push(item);
    else if (current.kind !== item.kind) throw Error("Type mismatch");
    else if (!sameValues(current.v, item.v)) conflicts.push(item);
  }
  return { additions, conflicts };
}
import { nextDue } from "../modules/tasks";
export async function complete(task: Row, fields: Values = task.v) {
  return db.transaction("rw", db.rows, async () => {
    const current = await db.rows.get(task.id);
    if (
      !current ||
      current.kind !== "agenda" ||
      !sameRow(current, task) ||
      current.v.status === "Done"
    )
      throw Error("Task changed");
    // Only the persisted link owns an existing occurrence, even after reopen.
    const v = { ...fields };
    delete v.completedOn;
    delete v.successor;
    if (current.v.successor) v.successor = current.v.successor;
    let successor: Row | undefined;
    if (v.repeat && v.repeat !== "None" && !v.successor) {
      const next = await save("agenda", {
        ...v,
        date: nextDue(v.date, v.repeat),
        status: "Open",
      });
      v.successor = next.id;
      successor = next;
    }
    const done = await save(
      "agenda",
      { ...v, status: "Done", completedOn: day() },
      task.id,
    );
    return { before: current, done, next: successor };
  });
}

export async function paidRenewal(row: Row) {
  await db.transaction("rw", db.rows, async () => {
    const bill = await db.rows.get(row.id);
    if (
      !bill ||
      !sameRow(bill, row) ||
      bill.kind !== "finance" ||
      bill.v.type !== "Subscription"
    )
      throw Error("Review the latest bill");
    const v = bill.v;
    await save("finance", {
      title: v.title,
      type: "Expense",
      category: v.category || "Subscriptions",
      date: v.date,
      amount: v.amount,
      subscription: row.id,
    });
    await save("finance", { ...v, date: nextDue(v.date, v.cycle) }, row.id);
  });
}

import { day } from "../app/prefs";
import { linkedIds, sourcesFor } from "../modules/activity";

export async function saveReview(sources: Row[], date: string, title: string) {
  const ids = sources.map((s) => s.id);
  if (
    !ids.length ||
    new Set(ids).size !== ids.length ||
    sourcesFor(sources, date).length !== ids.length
  )
    throw Error("Invalid selection");
  return db.transaction("rw", db.rows, async () => {
    const current = (await db.rows.bulkGet(ids)).filter((r): r is Row => !!r);
    if (!sameRows(sources, current)) throw Error("Source changed");
    const taken = new Set(
      (await db.rows.where("kind").equals("journal").toArray())
        .filter((r) => r.v.date === date)
        .flatMap(linkedIds),
    );
    if (ids.some((id) => taken.has(id))) throw Error("Already included");
    return save("journal", {
      date,
      title,
      sourceIds: ids.join(","),
      sourceTimes: sources.map((r) => r.updated).join(","),
    });
  });
}
export async function editRecord(before: Row, values: Values) {
  if (
    before.kind === "agenda" &&
    before.v.status !== "Done" &&
    values.status === "Done"
  )
    return (await complete(before, values)).done;
  return db.transaction("rw", db.rows, async () => {
    const latest = await db.rows.get(before.id);
    if (!latest || !sameRows([before], [latest])) throw Error("Stale edit");
    const v = { ...values };
    if (
      before.kind === "journal" &&
      before.v.sourceIds &&
      v.date !== before.v.date
    )
      throw Error("Linked date");
    if (before.kind === "agenda" && v.status === "Open") delete v.completedOn;
    return save(before.kind, v, before.id);
  });
}

export async function undoCompletion(change: {
  before: Row;
  done: Row;
  next?: Row;
}) {
  return db.transaction("rw", db.rows, async () => {
    const expected = change.next ? [change.done, change.next] : [change.done];
    const latest = (await db.rows.bulkGet(expected.map((r) => r.id))).filter(
      (r): r is Row => !!r,
    );
    if (!sameRows(expected, latest)) throw new UndoConflict("changed");
    const next = change.next;
    if (next) {
      await ensureUnlinked(next, change.done.id);
      await db.rows.delete(next.id);
      Dexie.currentTransaction!.on("complete", () => remember([next]));
    }
    await save("agenda", change.before.v, change.before.id);
  });
}
