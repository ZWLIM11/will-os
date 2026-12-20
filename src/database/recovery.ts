import { sameRow, kinds, reconcile, type Row, type Kind } from "./store";
import type { BackupImage } from "./crypto";

export function isComplete(image: BackupImage) {
  return image.version === 2 && image.coverage.length === kinds.length;
}
// Deletions in older releases can leave optional links dangling. Never silently
// bind a link to a different type or import a new broken required relationship.
function references(rows: Row[], warnings = new Set<string>()) {
  const ids = new Map(rows.map((r) => [r.id, r]));
  const projects = new Set(["will", "identity"]);
  const errors = new Map<string, string>();
  const seeds = new Set<string>();
  for (const r of rows)
    if (r.kind === "codexProject") {
      const key = r.v.seed || r.id;
      if (r.v.seed && seeds.has(key))
        errors.set(r.id, "Duplicate starter project");
      seeds.add(key);
      projects.add(key);
    }
  for (const { kind, v, id } of rows) {
    if (kind === "journal" && v.sourceIds) {
      for (const ref of v.sourceIds.split(",")) {
        const target = ids.get(ref);
        if (!target)
          warnings.add(
            "Some journal sources are missing. Saved text will be kept.",
          );
        else if (!["agenda", "note", "learning"].includes(target.kind))
          errors.set(id, "Journal link has the wrong type");
      }
    }
    if (kind === "inventory") {
      for (const field of ["photo", "receipt"] as const)
        if (v[field]) {
          const target = ids.get(v[field]);
          if (!target)
            warnings.add(
              "Inventory links to missing " +
                field +
                " records. Include them if available.",
            );
          else if (target.kind !== field)
            errors.set(id, "Inventory link has the wrong type");
        }
    }
    if (kind === "agenda" && v.successor && !ids.has(v.successor)) {
      warnings.add("Some next tasks are missing. Existing links will be kept.");
      continue;
    }
    if (kind === "finance" && v.subscription && !ids.has(v.subscription)) {
      warnings.add(
        "Some subscriptions are missing. Existing links will be kept.",
      );
      continue;
    }
    if (kind === "revision" && ids.get(v.source)?.kind !== "note")
      errors.set(
        id,
        "A linked note is missing. Review links. Include the note for each revision",
      );
    if (kind.startsWith("codex") && v.project && !projects.has(v.project))
      errors.set(id, "Include the linked Codex project");
    if (
      kind === "agenda" &&
      v.successor &&
      (v.successor === id || ids.get(v.successor)?.kind !== "agenda")
    )
      errors.set(id, "Missing or invalid next task");
    if (kind === "finance" && v.subscription) {
      const target = ids.get(v.subscription);
      if (
        target?.kind !== "finance" ||
        target.v.type !== "Subscription" ||
        target.id === id
      )
        errors.set(id, "Missing or invalid subscription");
    }
  }
  return errors;
}

export type NoteChoice = { fields: ("title" | "body")[]; at: string };
export function combineNote(
  current: Row,
  incoming: Row,
  choice: NoteChoice,
): Row {
  if (
    current.id !== incoming.id ||
    current.kind !== "note" ||
    incoming.kind !== "note"
  )
    throw Error("Only matching notes can be combined");
  const v = { ...current.v };
  for (const key of choice.fields) {
    if (key !== "title" && key !== "body") throw Error("Unsupported field");
    if (Object.hasOwn(incoming.v, key)) v[key] = incoming.v[key];
    else delete v[key];
  }
  return { ...current, v, updated: choice.at };
}
export function planRecovery(
  local: Row[],
  image: BackupImage,
  selected: Kind[],
  take: string[],
  replaceAll = false,
  deleted: readonly string[] = [],
  choices: ReadonlyMap<string, NoteChoice> = new Map(),
  included: ReadonlySet<string> = new Set(),
) {
  const incoming = replaceAll
    ? image.rows
    : image.rows.filter((r) => selected.includes(r.kind));
  if (replaceAll && !isComplete(image)) throw Error("Complete image required");
  const { additions: missing, conflicts } = reconcile(local, incoming);
  const approved = new Set(take);
  const flagged = new Set(deleted);
  const revivals = missing.filter((r) => flagged.has(r.id));
  const uncertain = missing.filter((r) => !flagged.has(r.id));
  const additions = missing.filter((r) =>
    flagged.has(r.id) ? approved.has(r.id) : replaceAll || included.has(r.id),
  );
  const originals = new Map(local.map((r) => [r.id, r]));
  const updates = conflicts.flatMap((r) => {
    if (replaceAll || approved.has(r.id)) return [r];
    const choice = choices.get(r.id);
    return choice?.fields.length
      ? [combineNote(originals.get(r.id)!, r, choice)]
      : [];
  });
  const writes = replaceAll ? incoming : [...additions, ...updates];
  const next = new Map((replaceAll ? [] : local).map((r) => [r.id, r]));
  for (const item of writes) next.set(item.id, item);
  const result = [...next.values()];
  const removed = local.filter((r) => !next.has(r.id));
  const existing = references(local);
  const warnings = new Set<string>();
  const problems = references(result, warnings);
  const changed = new Set(writes.map((r) => r.id));
  const errors = new Set<string>();
  for (const [id, message] of problems)
    if (changed.has(id) || existing.get(id) !== message) errors.add(message);
  if (replaceAll && additions.length !== missing.length)
    errors.add("Approve each previously deleted record or use merge");
  if (result.length > 30000)
    errors.add("The combined workspace exceeds 30,000 records.");
  const localById = originals;
  const incomingIds = new Set(image.rows.map((r) => r.id));
  const unchanged = new Set(
    image.rows
      .filter((r) => {
        const prev = localById.get(r.id);
        return prev && sameRow(prev, r);
      })
      .map((r) => r.id),
  );
  const counts = kinds
    .map((kind) => {
      const count = (rows: Row[]) => rows.filter((r) => r.kind === kind).length;
      const add = count(additions),
        update = count(updates);
      return {
        kind,
        incomingOnly: image.rows.filter(
          (r) => r.kind === kind && !localById.has(r.id),
        ).length,
        localOnly: local.filter(
          (r) => r.kind === kind && !incomingIds.has(r.id),
        ).length,
        different: image.rows.filter(
          (r) => r.kind === kind && localById.has(r.id) && !unchanged.has(r.id),
        ).length,
        same: image.rows.filter(
          (r) => r.kind === kind && localById.has(r.id) && unchanged.has(r.id),
        ).length,
        local: count(local),
        file: count(image.rows),
        add,
        update,
        conflicts: count(conflicts),
        skip: count(image.rows) - add - update,
        remove: count(removed),
      };
    })
    .filter((c) => c.local || c.file);
  return {
    counts,
    uncertain,
    revivals,
    conflicts,
    writes,
    result,
    removed,
    errors: [...errors],
    warnings: [...warnings],
    additions,
    updates,
  };
}
