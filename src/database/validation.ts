import { validProject, sources, statuses } from "../modules/codexModel";
import { z } from "zod";
import type { Kind, Values } from "./store";
const template = z
  .array(
    z.strictObject({
      name: z.string().min(1).max(120),
      required: z.boolean(),
      type: z.enum(["Number", "Date", "Text"]),
      fallback: z.string().max(1000),
    }),
  )
  .min(1)
  .max(40);
const monetary = /^\d{1,9}(\.\d{1,2})?$/;
export function validAmount(value: string) {
  return monetary.test(value) && Number(value) > 0;
}
export function validRecord({ kind, v }: { kind: Kind; v: Values }) {
  if (
    Object.keys(v).length > 48 ||
    Object.entries(v).some(
      ([k, value]) =>
        ["constructor", "prototype"].includes(k) ||
        (k !== "file" && value.length > 100000),
    )
  )
    return false;
  if (
    kind === "receipt" ||
    kind === "photo" ||
    kind === "paper" ||
    kind === "document"
  ) {
    const file = v.file;
    if (!file || file.length > 5400000) return false;
    const prefix =
      kind === "photo"
        ? /^data:image\/(?:jpeg|webp|png);base64,/
        : /^data:application\/pdf;base64,JVBERi0/;
    return (
      prefix.test(file) &&
      /^[a-z0-9+/]+={0,2}$/i.test(file.slice(file.indexOf(",") + 1))
    );
  }
  if (v.file !== undefined) return false;
  if (kind === "learning")
    return (
      Number.isInteger(Number(v.minutes)) &&
      Number(v.minutes) > 0 &&
      Number(v.minutes) <= 1440
    );
  if (kind.startsWith("codex")) {
    if (!validProject(v)) return false;
    if (kind === "codexAudit")
      return /^Saved codex(Task|Release|Doc|Prompt|Project)$/.test(v.title);
    if (kind === "codexProject")
      return (
        (!v.seed || ["will", "identity"].includes(v.seed)) &&
        ["Active", "Archived"].includes(v.state)
      );
    if (!v.project) return false;
    if (kind === "codexTask")
      return statuses.includes(v.status) && !!v.request?.trim();
    if (kind === "codexDoc") return sources.includes(v.title) && !!v.body;
    if (kind === "codexPrompt") return !!v.body;
  }
  if (["inventory", "place", "media", "trip"].includes(kind)) {
    if (
      !monetary.test(v.amount || "0") ||
      !monetary.test(v.cost || "0") ||
      !monetary.test(v.rating || "0") ||
      +v.rating > 5
    )
      return false;
    if (
      [v.finished, v.warranty].some(
        (s) => s && (!z.iso.date().safeParse(s).success || s < v.date),
      )
    )
      return false;
    if (kind === "place" && (v.lat || v.lon))
      return (
        [v.lat, v.lon].every((x) => /^-?\d+(\.\d+)?$/.test(x)) &&
        Math.abs(+v.lat) <= 90 &&
        Math.abs(+v.lon) <= 180
      );
    if (kind === "media")
      return (
        ["Movie", "Series", "Book", "Steam game", "Game"].includes(v.type) &&
        ["Planned", "In progress", "Completed", "Paused", "Dropped"].includes(
          v.status,
        ) &&
        monetary.test(v.total || "0") &&
        monetary.test(v.progress || "0") &&
        (!v.total || +v.progress <= +v.total) &&
        (v.status !== "Completed" || !!v.finished)
      );
  }
  if (kind === "finance")
    return (
      [
        "Expense",
        "Income",
        "Salary",
        "Budget",
        "Savings goal",
        "Emergency fund",
        "Asset",
        "Liability",
        "Subscription",
        "Worth snapshot",
        "EPF contribution",
      ].includes(v.type) &&
      validAmount(v.amount) &&
      ["fixed", "variable", "deductions", "saved"].every((k) =>
        monetary.test(v[k] || "0"),
      )
    );
  if (kind === "journal" && v.sourceIds) {
    const ids = v.sourceIds.split(","),
      times = v.sourceTimes?.split(",");
    return (
      !!times &&
      times.length === ids.length &&
      new Set(ids).size === ids.length &&
      ids.every((id) => z.uuid().safeParse(id).success) &&
      times.every((t) => z.iso.datetime().safeParse(t).success)
    );
  }
  if (
    kind === "agenda" &&
    v.completedOn &&
    !z.iso.date().safeParse(v.completedOn).success
  )
    return false;
  if (kind === "agenda")
    return (
      ["Done", "Open"].includes(v.status) &&
      (!v.repeat ||
        ["None", "Daily", "Weekly", "Monthly", "Yearly"].includes(v.repeat))
    );
  if (kind === "bookmark") {
    try {
      const url = new URL(v.link);
      return url.protocol === "https:" && !url.password && !url.username;
    } catch {
      return false;
    }
  }
  if (kind === "revision")
    return z.uuid().safeParse(v.source).success && typeof v.body === "string";
  if (kind === "workflow") {
    try {
      const steps = JSON.parse(v.steps);
      return (
        Array.isArray(steps) &&
        steps.length > 0 &&
        steps.length <= 12 &&
        steps.every(
          (s) =>
            Number.isInteger(s.index) &&
            s.index >= 0 &&
            s.index < 40 &&
            ["normalize", "uppercase", "lowercase", "trim", "fill"].includes(
              s.op,
            ),
        )
      );
    } catch {
      return false;
    }
  }
  if (kind === "skill" && v.salary && !monetary.test(v.salary)) return false;
  if (kind === "template") {
    try {
      return template.safeParse(JSON.parse(v.schema)).success;
    } catch {
      return false;
    }
  }
  if (kind === "note" || kind === "prompt") return typeof v.body === "string";
  if (kind === "card") return !!v.answer;
  if (kind === "fitness")
    return ["sets", "weight", "duration", "reps"].every(
      (k) => Number.isFinite(Number(v[k] || 0)) && Number(v[k] || 0) >= 0,
    );
  if (kind === "conversation")
    return !!v.answer && Number.isFinite(Number(v.cost)) && Number(v.cost) >= 0;
  if (kind === "agent")
    return ["Local extraction", "Study questions"].includes(v.type);
  if (kind === "skill" && v.evidence) {
    try {
      const url = new URL(v.evidence);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }
  return true;
}
