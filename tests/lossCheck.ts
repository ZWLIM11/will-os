// Standalone disposable exercise only. No application entry point imports this file.
import {
  create,
  finishBenchmark,
  lock,
  locked,
  open,
  rotate,
  releasePracticeFile,
  receivePracticeFile,
} from "./vaultBrowser";
import { sample } from "./vaultModel";
import { sameRows } from "../src/database/store";
const output = document.querySelector("output")!;
const prepare = document.querySelector<HTMLButtonElement>("#prepare")!;
const run = document.querySelector<HTMLButtonElement>("#restore")!;
const picker = document.querySelector<HTMLInputElement>("#package")!;
const proof = document.querySelector<HTMLInputElement>("#paper")!;
const panel = document.querySelector<HTMLElement>("#downloads")!;
const id = (n: number) =>
  "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
function fixture() {
  const result = sample();
  const stamp = "2026-12-15T12:00:00.000Z";
  result.records.created = stamp;
  const date = stamp.slice(0, 10);
  const rows = result.records.rows;
  rows.length = 0;
  for (let i = 1; i <= 1000; i++)
    rows.push({
      id: id(i),
      kind: "note",
      updated: stamp,
      v: {
        title: "Practice note " + i,
        body: ("Weekly review · 每周回顾 " + i + " ").repeat(24),
        date,
      },
    });
  rows.push({
    id: id(1001),
    kind: "document",
    updated: stamp,
    v: {
      date,
      title: "Practice attachment",
      file:
        "data:application/pdf;base64," +
        btoa("%PDF-1.4\n" + "abcD".repeat(524288) + "\n%%EOF"),
    },
  });
  rows.push({
    id: id(1002),
    kind: "journal",
    updated: stamp,
    v: {
      title: "Practice journal",
      date,
      sourceIds: id(1) + "," + id(1000),
      sourceTimes: stamp + "," + stamp,
    },
  });
  result.preferences = {
    zone: "Asia/Kuala_Lumpur",
    theme: "Ivory",
    draft: JSON.stringify({ date, body: "Practice draft · 草稿" }),
  };
  return result;
}
function compare(
  actual: ReturnType<typeof sample>,
  expected: ReturnType<typeof sample>,
) {
  const rows = actual.records.rows;
  const link = rows.find((r) => r.kind === "journal");
  if (
    actual.records.created !== expected.records.created ||
    !sameRows(rows, expected.records.rows) ||
    !link?.v.sourceIds
      .split(",")
      .every((key) => rows.some((r) => r.id === key && r.kind === "note")) ||
    JSON.stringify(actual.preferences) !== JSON.stringify(expected.preferences)
  )
    throw Error("Mismatch");
}
function offer(selector: string, file: Blob) {
  const item = document.querySelector<HTMLAnchorElement>(selector)!;
  item.href = URL.createObjectURL(file);
}
let interrupted = false;
function requireForeground() {
  if (interrupted || document.hidden) throw Error("Practice interrupted");
}
function stop() {
  interrupted = document.hidden;
  document.getElementById("picker-state")!.textContent =
    "File selections cleared.";
  picker.value = "";
  proof.value = "";
  output.focus();
  prepare.disabled = true;
  run.disabled = true;
  picker.disabled = true;
  proof.disabled = true;
}
async function fail(
  reason = "Check the two practice files and local storage permissions.",
) {
  lock();
  await finishBenchmark().catch(() => {});
  output.textContent = interrupted
    ? "Incomplete. The practice page left the foreground. Retry in a fresh disposable profile. Keep migration on hold."
    : "Incomplete. " +
      reason +
      " Start in a fresh disposable profile. Keep migration on hold.";
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    interrupted = true;
    lock();
  }
});
prepare.onclick = async () => {
  stop();
  output.textContent = "Building the synthetic copy…";
  try {
    const separate = crypto.randomUUID(),
      begin = performance.now();
    if (!(await create(crypto.randomUUID(), separate, fixture())))
      throw Error();
    const copy = await releasePracticeFile();
    await finishBenchmark();
    requireForeground();
    offer("#copy", copy);
    offer(
      "#recovery",
      new Blob(["WILL-PRACTICE-33 " + separate], { type: "text/plain" }),
    );
    panel.hidden = false;
    panel.scrollIntoView({ block: "nearest" });
    output.dataset.ms = String(Math.round(performance.now() - begin));
    output.textContent =
      "Copy ready · " +
      copy.size.toLocaleString("en") +
      " bytes. Save each practice file separately. Close this profile before recovery.";
  } catch {
    await fail();
  }
};
async function space() {
  try {
    const s = await navigator.storage.estimate();
    return s.quota === undefined || s.usage === undefined
      ? null
      : s.quota - s.usage;
  } catch {
    return null;
  }
}
run.onclick = async () => {
  const source = picker.files?.[0],
    key = proof.files?.[0];
  if (!source || !key) {
    output.textContent = "Choose both practice files first.";
    (source ? proof : picker).focus();
    return;
  }
  stop();
  output.textContent = "Checking independent recovery…";
  let reason = "Choose a valid practice copy and separate practice proof.";
  let peak = 0;
  const measure = () => {
    peak = Math.max(
      peak,
      (performance as Performance & { memory?: { usedJSHeapSize: number } })
        .memory?.usedJSHeapSize ?? 0,
    );
  };
  const sampler = setInterval(measure, 25);
  try {
    const begin = performance.now();
    const before = await space();
    if (
      !/\.willproof$/i.test(key.name) ||
      !/\.willpractice$/i.test(source.name) ||
      key.size > 96 ||
      source.size > 8000000
    )
      throw Error();
    const code = await key.text();
    if (!/^WILL-PRACTICE-33 [a-f0-9-]{36}$/.test(code)) throw Error();
    const recovery = code.split(" ")[1];
    requireForeground();
    const expected = fixture();
    let rejected = false;
    try {
      await receivePracticeFile(source, crypto.randomUUID(), false, expected);
    } catch {
      rejected = true;
    }
    if (!rejected || !locked()) throw Error("Wrong proof accepted");
    requireForeground();
    reason =
      "Practice copy or proof could not be verified. Check that they match and storage is available.";
    if (await receivePracticeFile(source, recovery, true, expected))
      throw Error("Write interruption");
    reason = "Recovery or cleanup did not complete. No recovery result.";
    requireForeground();
    if (!(await receivePracticeFile(source, recovery, false, expected)))
      throw Error("Import");
    requireForeground();
    const start = performance.now();
    const restored = await open("offline", recovery);
    const unlockMs = Math.round(performance.now() - start);
    compare(restored, expected);
    if (await rotate(crypto.randomUUID(), crypto.randomUUID(), true))
      throw Error("Rotation interruption");
    requireForeground();
    compare(await open("offline", recovery), expected);
    if (await receivePracticeFile(source, recovery, false, expected))
      throw Error("Stale import");
    lock();
    if (!locked()) throw Error("Lock");
    measure();
    const staged = await space();
    await finishBenchmark();
    requireForeground();
    const elapsedMs = Math.round(performance.now() - begin);
    output.dataset.metrics = JSON.stringify({
      elapsedMs,
      unlockMs,
      before,
      staged,
      heap: peak || null,
      bytes: source.size,
    });
    output.textContent = [
      "Passed · 1,002 synthetic records",
      "All fields, attachment bytes, journal links, preferences and sample draft matched.",
      "Wrong proof refused. Interrupted writes rolled back. Repeated import refused. Practice database removed.",
      "Total " + elapsedMs + " ms · Unlock " + unlockMs + " ms",
      "Browser quota remaining before / staged (bytes) · " +
        (before ?? "unknown") +
        " / " +
        (staged ?? "unknown"),
      "Largest sampled JS heap (bytes) · " + (peak || "unknown"),
      "Battery and process memory unknown. Keep migration on hold.",
    ].join("\n");
  } catch {
    await fail(reason);
  } finally {
    clearInterval(sampler);
    output.focus();
  }
};
