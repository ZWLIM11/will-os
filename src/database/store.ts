import Dexie, { type Table } from "dexie";
import { useLiveQuery } from "dexie-react-hooks";
import { z } from "zod";
export const kinds = [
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
const row = z.strictObject({
  id: z.uuid(),
  kind: z.enum(kinds),
  updated: z.iso.datetime(),
  v: z
    .record(z.string().regex(/^[A-Za-z][\w ]{0,64}$/), z.string().max(6000000))
    .refine(
      (v) => Boolean(v.title?.trim()) && z.iso.date().safeParse(v.date).success,
    ),
});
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
export function useRows(kind?: Kind) {
  return useLiveQuery(
    async () => {
      const data = await (kind ? db.rows.where({ kind }) : db.rows).toArray();
      return data.sort(
        (a, b) =>
          b.v.date.localeCompare(a.v.date) ||
          b.updated.localeCompare(a.updated),
      );
    },
    [kind],
    [],
  );
}
export async function save(
  kind: Kind,
  v: Values,
  id = crypto.randomUUID() as string,
) {
  await db.rows.put(
    row.parse({ kind, v, id, updated: new Date().toISOString() }),
  );
}
export async function remove(r: Row) {
  if (confirm("Delete this record permanently?")) await db.rows.delete(r.id);
}
export async function replace(rows: Row[]) {
  await db.transaction("rw", db.rows, async () => {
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
