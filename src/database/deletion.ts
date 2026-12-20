import { pref, set } from "../app/prefs";
import type { Row } from "./store";
import { z } from "zod";
export const key = "deletionHistory";
const entries = z
  .array(
    z.object({
      id: z.uuid(),
      kind: z.string().regex(/^[a-zA-Z]+$/),
      at: z.number().int(),
    }),
  )
  .max(500);
export function history(raw: string, now = Date.now()) {
  if (!raw) return [];
  return entries
    .parse(JSON.parse(raw))
    .filter((item) => now - item.at < 90 * 86400000);
}
export function remember(rows: Pick<Row, "id" | "kind">[]) {
  try {
    const raw = pref(key);
    if (!raw) return;
    const at = Date.now();
    const next = appendHistory(raw, rows, at);
    if (next !== raw) set(key, next);
  } catch {
    window.alert(
      "Deletion history could not be updated. Check incoming records manually.",
    );
  }
}

export function appendHistory(
  raw: string,
  rows: Pick<Row, "id" | "kind">[],
  at: number,
) {
  const data = new Map(history(raw, at).map((item) => [item.id, item]));
  for (const { id, kind } of rows) {
    data.delete(id);
    data.set(id, { id, kind, at });
  }
  return JSON.stringify(Array.from(data.values()).slice(-500));
}
