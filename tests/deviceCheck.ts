// Offline test page only. Never mount in the application.
import {
  create,
  open,
  rotate,
  locked,
  lock,
  finishBenchmark,
} from "./vaultBrowser";
import { sample } from "./vaultModel";
const start = document.querySelector("button")!;
const output = document.querySelector("output")!;
async function run() {
  start.disabled = true;
  output.textContent = "Checking encrypted copies and interrupted writes…";
  const memory = () =>
    (performance as Performance & { memory?: { usedJSHeapSize: number } })
      .memory?.usedJSHeapSize ?? 0;
  let maximum = memory();
  const timer = setInterval(() => (maximum = Math.max(maximum, memory())), 30);
  try {
    const normal = crypto.randomUUID(),
      offline = crypto.randomUUID();
    const source = sample();
    const first = source.records.rows[0];
    source.records.rows = Array.from({ length: 1000 }, (_, i) => ({
      ...first,
      id: crypto.randomUUID(),
      v: {
        ...first.v,
        title: "Synthetic notebook " + i,
        body: "Weekly review · 每周回顾 ".repeat(24),
      },
    }));
    source.records.rows.push({
      ...first,
      id: crypto.randomUUID(),
      kind: "document",
      v: {
        ...first.v,
        title: "Synthetic attachment",
        file:
          "data:application/pdf;base64," +
          btoa("%PDF-1.4\n" + "a".repeat(2 * 1024 * 1024) + "\n%%EOF"),
      },
    });
    source.preferences.theme = "Ivory";
    source.preferences.draft = JSON.stringify({
      body: "Optional synthetic draft",
      date: first.v.date,
    });
    const expected = JSON.stringify(source);
    const t = performance.now();
    if (!(await create(normal, offline, source))) throw Error();
    const staged = performance.now() - t;
    let rejected = false;
    try {
      await open("normal", crypto.randomUUID());
    } catch {
      rejected = true;
    }
    if (!rejected || !locked()) throw Error();
    const before = performance.now();
    const restored = await open("offline", offline);
    const elapsed = performance.now() - before;
    if (JSON.stringify(restored) !== expected) throw Error();
    if (await rotate(crypto.randomUUID(), crypto.randomUUID(), true))
      throw Error();
    if (JSON.stringify(await open("normal", normal)) !== expected)
      throw Error();
    lock();
    if (!locked()) throw Error();
    const bytes = await finishBenchmark();
    output.textContent = [
      "Passed · 1,001 records",
      "Backup readback, failed unlock, offline recovery and interrupted rotation passed.",
      "Staging and verification · " + Math.round(staged) + " ms",
      "Recovery unlock · " + Math.round(elapsed) + " ms",
      "Encrypted payload and key envelopes · " + bytes + " bytes",
      maximum
        ? "Largest sampled JS heap · " + maximum + " bytes"
        : "JS heap measurement unavailable",
      "The synthetic database was removed. This does not measure total memory, battery or minimum free space.",
    ].join("\n");
  } catch {
    lock();
    await finishBenchmark().catch(() => {});
    output.textContent =
      "Check incomplete. Use a disposable browser profile with local storage and Web Crypto available. Keep the page in the foreground. Do not migrate any records.";
  } finally {
    clearInterval(timer);
  }
}
start.onclick = () => void run();
