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
const row = z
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
const db = new Dexie("will-local-demo") as Dexie & { rows: Table<Row, string> };
db.version(1).stores({ rows: "id,kind,updated" });
export function useRows(kind?: Kind | Kind[]) {
  return useLiveQuery(
    async () => {
      const data = await (
        Array.isArray(kind)
          ? db.rows.where("kind").anyOf(kind)
          : kind
            ? db.rows.where({ kind })
            : db.rows
      ).toArray();
      return data.sort(
        (a, b) =>
          b.v.date.localeCompare(a.v.date) ||
          b.updated.localeCompare(a.updated),
      );
    },
    [JSON.stringify(kind)],
    [],
  );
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
  } else await db.rows.put(record);
  if (
    kind.startsWith("codex") &&
    kind !== "codexAudit" &&
    localStorage.getItem("will.codingAudit") === "true"
  )
    await save("codexAudit", {
      title: "Saved " + kind,
      date: record.updated.slice(0, 10),
    });
  return record;
}
export async function undoCreate(record: Pick<Row, "id" | "updated">) {
  await db.transaction("rw", db.rows, async () => {
    const current = await db.rows.get(record.id);
    if (!current || current.updated !== record.updated)
      throw Error("Record changed");
    await db.rows.delete(record.id);
  });
}
export async function remove(r: Row) {
  if (confirm("Delete this record permanently?"))
    await db.transaction("rw", db.rows, async () => {
      if (
        r.kind === "codexProject" &&
        (await db.rows
          .filter((item) => item.v.project === (r.v.seed || r.id))
          .count())
      ) {
        alert("Archive the project or remove its linked records first.");
        return;
      }
      if (r.kind === "note")
        await db.rows
          .where({ kind: "revision" })
          .filter((x) => x.v.source === r.id)
          .delete();
      await db.rows.delete(r.id);
    });
}
export async function replace(rows: Row[], expected?: Row[]) {
  await db.transaction("rw", db.rows, async () => {
    if (expected) {
      const latest = await db.rows.toArray(),
        versions = new Map(expected.map((r) => [r.id, r.updated]));
      if (
        latest.length !== expected.length ||
        latest.some((r) => versions.get(r.id) !== r.updated)
      )
        throw Error("Concurrent change");
    }
    await db.rows.clear();
    await db.rows.bulkAdd(rows);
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
    else if (JSON.stringify(current.v) !== JSON.stringify(item.v))
      conflicts.push(item);
  }
  return { additions, conflicts };
}
export async function mergeRecords(
  local: Row[],
  incoming: Row[],
  approved: string[],
) {
  await db.transaction("rw", db.rows, async () => {
    const current = await db.rows.toArray();
    const versions = new Map(local.map((r) => [r.id, r.updated]));
    if (
      current.length !== local.length ||
      current.some((r) => versions.get(r.id) !== r.updated)
    )
      throw Error("Concurrent change");
    const { additions, conflicts } = reconcile(current, incoming);
    await db.rows.bulkPut([
      ...additions,
      ...conflicts.filter((r) => approved.includes(r.id)),
    ]);
  });
}

import { nextDue } from "../modules/tasks";
export async function complete(task: Row) {
  return db.transaction("rw", db.rows, async () => {
    const current = await db.rows.get(task.id);
    if (
      !current ||
      current.kind !== "agenda" ||
      current.updated !== task.updated ||
      current.v.status === "Done"
    )
      throw Error("Task changed");
    const v = current.v;
    if (v.repeat && v.repeat !== "None" && !v.successor) {
      const next = await save("agenda", {
        ...v,
        date: nextDue(v.date, v.repeat),
        status: "Open",
      });
      v.successor = next.id;
    }
    await save("agenda", { ...v, status: "Done" }, task.id);
  });
}

export async function paidRenewal(row: Row) {
  await db.transaction("rw", db.rows, async () => {
    const bill = await db.rows.get(row.id);
    if (
      !bill ||
      bill.updated !== row.updated ||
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
