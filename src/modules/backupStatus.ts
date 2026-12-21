import {
  createContext,
  useContext,
  useRef,
  useSyncExternalStore,
  useEffect,
  useState,
} from "react";
import { z } from "zod";
import { day, pref, set, usePref } from "../app/prefs";
import {
  subscribeWorkspace,
  workspaceRevision,
  workspaceIndex,
  kinds,
  sameRow,
  type Row,
} from "../database/store";
import type { BackupImage } from "../database/crypto";
import { isComplete } from "../database/recovery";

const sha = z.string().regex(/^[a-f0-9]{64}$/);
const full = z.object({
  id: sha,
  created: z.iso.datetime(),
  records: z.int().nonnegative(),
  signature: sha,
});
const proof = z.object({ id: sha, at: z.iso.datetime() });
function parse<T>(schema: z.ZodType<T>, s: string) {
  try {
    return schema.parse(JSON.parse(s));
  } catch {
    return undefined;
  }
}
async function hash(data: ArrayBuffer) {
  const bytes = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
export function versions(rows: Pick<Row, "id" | "updated">[]) {
  return hash(
    new TextEncoder().encode(
      JSON.stringify(
        rows
          .map((r) => [r.id, r.updated])
          .sort(([a], [b]) => a.localeCompare(b)),
      ),
    ).buffer,
  );
}
export async function describe(file: Blob, rows: Row[], created: string) {
  return {
    id: await hash(await file.arrayBuffer()),
    signature: await versions(rows),
    records: rows.length,
    created,
  };
}
export function generated(info: z.infer<typeof full>) {
  set("fullEvidence", JSON.stringify(info));
  set("fullBackup", info.created);
}
// A fingerprint identifies a file. Only a comparison of the full rows can
// establish that its contents cover this local snapshot.
export function compareCoverage(local: Row[], file: Row[]) {
  const incoming = new Map(file.map((row) => [row.id, row]));
  let missing = 0,
    changed = 0;
  for (const row of local) {
    const candidate = incoming.get(row.id);
    if (!candidate) missing++;
    else if (!sameRow(row, candidate)) changed++;
  }
  const extra = file.length - local.length + missing;
  return {
    missing,
    extra,
    changed,
    equal: missing === 0 && extra === 0 && changed === 0,
  };
}
export type Inspection =
  | { scope: "full"; id: string; coverage: ReturnType<typeof compareCoverage> }
  | { scope: "legacy" | "partial" };

export async function inspected(
  file: Blob,
  image: BackupImage,
  rows: Row[],
  current: () => boolean,
  compare: (raw: string, at: string, equal: boolean) => void,
  alive: () => boolean,
): Promise<Inspection | undefined> {
  const at = new Date().toISOString();
  if (isComplete(image)) {
    const id = await hash(await file.arrayBuffer());
    if (!alive()) return;
    // Older exports have no fingerprint. Adopt only exact complete matches before any tracked export exists.
    const coverage = compareCoverage(rows, image.rows);
    const { equal } = coverage;
    const fresh = current();
    if (!pref("fullEvidence") && fresh && equal) {
      const info = await describe(file, image.rows, image.created);
      if (current()) generated(info);
    }
    const latest = parse(full, pref("fullEvidence"));
    if (!alive()) return;
    if (latest?.id === id) {
      set("matchedFull", JSON.stringify({ id, at }));
      if (fresh) compare(pref("fullEvidence"), at, equal);
    } else {
      set("otherVerification", "Other full file · " + at);
    }
    return { scope: "full", id, coverage };
  }
  const scope = image.version === 1 ? "Legacy backup" : "Partial file";
  set("otherVerification", scope + " · " + at);
  return { scope: image.version === 1 ? "legacy" : "partial" };
}
export function backupState(
  raw: string,
  match: string,
  legacy: string,
  interval: string,
  now: number,
) {
  const info = parse(full, raw);
  const evidence = parse(proof, match);
  const verified = info && evidence?.id === info.id ? evidence.at : undefined;
  const days = [7, 14, 30, 60].includes(+interval) ? +interval : 30;
  const age = now - Date.parse(info?.created || legacy);
  const overdue = !Number.isFinite(age) || age < 0 || age >= days * 86400000;
  const state =
    !info && !legacy
      ? "empty"
      : !verified
        ? "pending"
        : overdue
          ? "due"
          : "verified";
  return {
    info,
    legacy,
    overdue,
    dueAt: Number.isFinite(age)
      ? new Date(now - age + days * 86400000).toISOString()
      : undefined,
    invalid: !!(
      (raw && !info) ||
      (match && !evidence) ||
      (!info && legacy && !Number.isFinite(Date.parse(legacy)))
    ),
    verified,
    state,
    days,
    key: "backup-" + (info?.id || legacy) + "-" + state + "-" + days,
  };
}
type Comparison = { raw: string; revision: number; equal: boolean; at: string };
type IndexRead = {
  revision: number;
  raw: string;
  count: number;
  signature?: string;
  error?: boolean;
};
export function recoveryAction(
  state: ReturnType<typeof backupState>,
  reading?: IndexRead,
  comparison?: Comparison,
) {
  const { info, verified, overdue } = state;
  if (!reading) return "loading";
  if (reading.error || state.invalid) return "error";
  if (!info)
    return state.legacy ? "unknown" : reading.count ? "missing" : "empty";
  if (
    reading.count !== info.records ||
    reading.signature !== info.signature ||
    comparison?.equal === false
  )
    return "different";
  if (!verified) return "pending";
  if (!comparison) return "unknown";
  return overdue ? "due" : "matched";
}
const labels = {
  loading: ["Checking this browser…", "", ""],
  error: ["Backup status unavailable", "Review recovery", "recovery"],
  empty: [
    "This browser has no local records",
    "Import an encrypted backup",
    "transfer",
  ],
  missing: ["No full export recorded here", "Create full backup", "export"],
  different: [
    "Local records differ from the export",
    "Create updated backup",
    "export",
  ],
  pending: [
    "Download requested · file unchecked",
    "Check exported file",
    "transfer",
  ],
  unknown: ["Current contents unconfirmed", "Compare with file", "transfer"],
  due: ["Backup reminder due", "Create full backup", "export"],
  matched: [
    "File checked · records matched",
    "View recovery details",
    "recovery",
  ],
} as const;
export function useRecoveryModel() {
  const now = useClock(),
    raw = usePref("fullEvidence"),
    match = usePref("matchedFull"),
    legacy = usePref("fullBackup"),
    interval = usePref("backupDays", "30");
  const state = backupState(raw, match, legacy, interval, now);
  const zone = usePref("zone", "Asia/Kuala_Lumpur");
  const revision = useSyncExternalStore(subscribeWorkspace, workspaceRevision);
  const [reading, update] = useState<IndexRead>();
  const [attempt, retry] = useState(0);
  const [result, show] = useState<Comparison>();
  const [checking, wait] = useState(false);
  const generation = useRef(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      generation.current++;
    };
  }, []);
  useEffect(() => {
    let active = true;
    async function read() {
      try {
        const index = await workspaceIndex(!!raw);
        const signature = raw ? await versions(index.rows) : undefined;
        if (active) update({ revision, raw, count: index.count, signature });
      } catch {
        if (active) update({ revision, raw, count: 0, error: true });
      }
    }
    void read();
    return () => {
      active = false;
    };
  }, [revision, raw, attempt]);
  useEffect(() => {
    show((previous) =>
      previous?.raw === raw && previous.revision === revision
        ? previous
        : undefined,
    );
  }, [raw, revision]);
  const current =
    reading?.revision === revision && reading.raw === raw ? reading : undefined;
  const comparison =
    result?.raw === raw &&
    result.revision === revision &&
    result.at === state.verified
      ? result
      : undefined;
  const mode = checking
    ? "loading"
    : recoveryAction(state, current, comparison);
  const [title, action, target] = labels[mode];
  const alerts = usePref("backupAlerts", "true") === "true";
  const enabled =
    alerts &&
    mode !== "matched" &&
    mode !== "loading" &&
    (mode !== "unknown" || state.overdue || (!!state.legacy && !state.info));
  const key =
    mode === "different"
      ? "backup-" + state.info?.id + "-different-" + state.days
      : state.key;
  const dismissed = usePref("dismiss").split(",").includes(key);
  const snoozed = usePref("snoozed")
    .split(",")
    .includes(day(new Date(now), zone) + "/" + key);
  const hidden = dismissed || snoozed;
  function format(stamp?: string, short = false) {
    if (!stamp || !Number.isFinite(Date.parse(stamp))) return "Not recorded";
    return (
      new Date(stamp).toLocaleString(
        "en-GB",
        short
          ? { day: "numeric", month: "short", timeZone: zone }
          : { dateStyle: "medium", timeStyle: "medium", timeZone: zone },
      ) + (short ? "" : " · " + zone)
    );
  }
  async function inspect(
    file: Blob,
    image: BackupImage,
    rows: Row[],
    snapshot: number,
  ) {
    if (!mounted.current) return;
    const ticket = ++generation.current;
    const alive = () => mounted.current && ticket === generation.current;
    wait(true);
    try {
      return await inspected(
        file,
        image,
        rows,
        () =>
          alive() &&
          workspaceRevision() === snapshot &&
          pref("fullEvidence") === raw,
        (baseline, at, equal) => {
          if (alive() && snapshot === workspaceRevision())
            show({ raw: baseline, at, equal, revision: snapshot });
        },
        alive,
      );
    } finally {
      if (alive()) wait(false);
    }
  }
  return {
    ...state,
    revision,
    mode,
    title,
    action,
    target,
    enabled,
    key,
    hidden,
    format,
    inspect,
    comparison,
    retryRead: () => {
      update(undefined);
      retry((i) => i + 1);
    },
    readError: !!current?.error,
    count: current?.error ? undefined : current?.count,
  };
}
export const RecoveryContext = createContext<ReturnType<
  typeof useRecoveryModel
> | null>(null);
export function useBackupStatus() {
  const value = useContext(RecoveryContext);
  if (!value) throw Error("Missing recovery context");
  return value;
}
export function useClock() {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const refresh = () => tick(Date.now());
    const timer = setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  return Math.max(now, Date.now());
}
export const fullCoverage = kinds.length;
