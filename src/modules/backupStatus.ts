import { useEffect, useState } from "react";
import { z } from "zod";
import { day, pref, set, usePref } from "../app/prefs";
import { kinds, sameRows, type Row } from "../database/store";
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
export function versions(rows: Row[]) {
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
export async function inspected(file: Blob, image: BackupImage, rows: Row[]) {
  const at = new Date().toISOString();
  if (isComplete(image)) {
    const id = await hash(await file.arrayBuffer());
    // Older exports have no fingerprint. Adopt only exact complete matches before any tracked export exists.
    if (!pref("fullEvidence") && sameRows(rows, image.rows)) {
      const info = await describe(file, image.rows, image.created);
      if (!pref("fullEvidence")) generated(info);
    }
    const latest = parse(full, pref("fullEvidence"));
    if (latest?.id === id) {
      set("matchedFull", JSON.stringify({ id, at }));
      return "Latest full export verified.";
    }
  }
  const scope =
    image.version === 1
      ? "Legacy backup"
      : isComplete(image)
        ? "Other full file"
        : "Partial file";
  set("otherVerification", scope + " · " + at);
  return scope + " checked separately.";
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
  const title =
    state === "empty"
      ? "No complete encrypted export recorded"
      : state === "pending"
        ? "Full export · verification pending"
        : state === "due"
          ? "Full backup due · " + days + "-day reminder"
          : "Full export verified";
  return {
    info,
    verified,
    state,
    days,
    title,
    key: "backup-" + (info?.id || legacy) + "-" + state + "-" + days,
  };
}
export function useBackupStatus(now: number) {
  const value = backupState(
    usePref("fullEvidence"),
    usePref("matchedFull"),
    usePref("fullBackup"),
    usePref("backupDays", "30"),
    now,
  );
  const alerts = usePref("backupAlerts", "true") === "true";
  const dismissed = usePref("dismiss").split(",").includes(value.key);
  const snoozed = usePref("snoozed")
    .split(",")
    .includes(
      day(new Date(now), usePref("zone", "Asia/Kuala_Lumpur")) +
        "/" +
        value.key,
    );
  return {
    ...value,
    enabled: alerts && value.state !== "verified",
    hidden: dismissed || snoozed,
  };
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
export function useChanged(rows: Row[], signature?: string) {
  const [current, update] = useState("");
  useEffect(() => {
    let stale = false;
    if (signature)
      void versions(rows)
        .then((s) => {
          if (!stale) update(s);
        })
        .catch(() => update(""));
    return () => {
      stale = true;
    };
  }, [rows, signature]);
  return !signature || !current
    ? ""
    : signature === current
      ? "Record versions match this export."
      : "Local records differ from this export.";
}
export const fullCoverage = kinds.length;
