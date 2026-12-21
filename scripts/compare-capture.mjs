// Optional two-version comparison. Both UI builds stay in memory and use the
// current toolchain. Supply the V3.3 and V3.4 commits. Use --candidate for
// V3.4 vs working tree and --extended for ten independent first entries.
// Each version runs two five-item batches with the order reversed. Count focus
// corrections separately. Synthetic input cannot establish human typing speed.
import { build } from "vite";
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { relative } from "node:path";
import assert from "node:assert/strict";
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const v33 = "de7b17a72733e90d9ca093bdf22d1807ad5821a0";
const v34 = "8980843e6edb795888f68e394be86d90fff12cf6";
const candidate = process.argv.includes("--candidate");
const batches = process.argv.includes("--extended") ? 10 : 2;
async function bundle(previous) {
  const changed =
    previous &&
    new Set(
      git("diff", "--name-only", previous, "--", "src").trim().split(/\r?\n/),
    );
  const output = await build({
    mode: "production",
    envFile: false,
    logLevel: "silent",
    build: { write: false },
    plugins: previous
      ? [
          {
            name: "prior-release",
            enforce: "pre",
            load(id) {
              const key = relative(process.cwd(), id).replaceAll("\\", "/");
              if (changed.has(key)) return git("show", previous + ":" + key);
            },
          },
        ]
      : [],
  });
  return new Map(
    (Array.isArray(output) ? output[0] : output).output.map((x) => [
      "/" + x.fileName,
      x.type === "chunk" ? x.code : x.source,
    ]),
  );
}
const builds = candidate
  ? [await bundle(v34), await bundle(null)]
  : [await bundle(v33), await bundle(v34)];
// Confirm the two builds used different capture implementations.
for (const [version, files] of builds.entries())
  assert.equal(
    [...files.values()].some(
      (body) =>
        typeof body === "string" &&
        body.includes(candidate ? "capture-feedback" : "Expense saved here."),
    ),
    version === 1,
  );
const browser = await chromium.launch({ channel: "chrome", headless: true });
const measurements = [];
try {
  for (const width of [390, 1440])
    for (const type of ["Task", "Expense"])
      for (let batch = 0; batch < batches; batch++)
        for (const version of batch % 2 ? [1, 0] : [0, 1]) {
          const touch = width === 390;
          const page = await browser.newPage({
            viewport: { width, height: touch ? 844 : 960 },
            offline: true,
            hasTouch: touch,
            reducedMotion: "reduce",
          });
          page.setDefaultTimeout(7500);
          const files = builds[version];
          await page.route("**/*", (r) => {
            const u = new URL(r.request().url());
            const key = u.pathname === "/app" ? "/index.html" : u.pathname;
            const body = files.get(key);
            if (u.origin !== "http://127.0.0.1:4142" || !body) return r.abort();
            return r.fulfill({
              contentType: key.endsWith(".html")
                ? "text/html"
                : key.endsWith(".css")
                  ? "text/css"
                  : key.endsWith(".js")
                    ? "application/javascript"
                    : "application/octet-stream",
              body: typeof body === "string" ? body : Buffer.from(body),
            });
          });
          await page.goto("http://127.0.0.1:4142/app");
          const launch = page.getByRole("button", { name: type, exact: true });
          await launch.waitFor();
          const dialog = page.getByRole("dialog"),
            title = dialog.getByLabel("Title"),
            amount = dialog.getByLabel("Amount");
          const action = (target) => (touch ? target.tap() : target.click());
          const writes = [];
          for (let i = 0; i < 5; i++) {
            let extra = 0;
            const start = performance.now();
            if (i === 0) await action(launch);
            const first = type === "Expense" ? amount : title;
            await first.waitFor();
            if (
              !(await first.evaluate((el) => el === document.activeElement))
            ) {
              extra++;
              await action(first);
            }
            if (type === "Expense") {
              await page.keyboard.insertText("3.25");
              await action(title);
            }
            const label = "Sample 旅行 " + i;
            await page.keyboard.insertText(label);
            if (type === "Task" && !touch) await title.press("Enter");
            else
              await action(
                dialog.getByText("Save " + type.toLowerCase(), { exact: true }),
              );
            await dialog
              .getByRole("status")
              .filter({ hasText: type + " saved" })
              .waitFor();
            const ms = Math.round(performance.now() - start);
            assert.equal(await title.inputValue(), "");
            if (type === "Expense") assert.equal(await amount.inputValue(), "");
            writes.push({ first: i === 0, extra, ms });
          }
          const rows = await page.evaluate(
            () =>
              new Promise((resolve, reject) => {
                const db = indexedDB.open("will-local-demo");
                db.onsuccess = () => {
                  const q = db.result
                    .transaction("rows")
                    .objectStore("rows")
                    .getAll();
                  q.onsuccess = () => {
                    resolve(
                      q.result.map((r) => [
                        r.kind,
                        r.v.title,
                        r.v.amount ?? "",
                      ]),
                    );
                    db.result.close();
                  };
                  q.onerror = () => reject(Error("Read failed"));
                };
              }),
          );
          assert.equal(rows.length, 5);
          for (let i = 0; i < 5; i++)
            assert(
              rows.some(
                ([kind, label, amount]) =>
                  kind === (type === "Task" ? "agenda" : "finance") &&
                  label === "Sample 旅行 " + i &&
                  amount === (type === "Task" ? "" : "3.25"),
              ),
            );
          if (version === 1)
            assert(writes.slice(1).every((item) => item.extra === 0));
          measurements.push(
            ...writes.map((e) => ({ ...e, width, type, version })),
          );
          await page.close();
        }
  const median = (items) => {
    const a = items.map((x) => x.ms).sort((a, b) => a - b);
    return (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
  };
  for (const width of [390, 1440])
    for (const type of ["Task", "Expense"])
      for (const version of [0, 1]) {
        const all = measurements.filter(
          (t) => t.width === width && t.type === type && t.version === version,
        );
        const repeat = all.filter((t) => !t.first);
        console.log(
          JSON.stringify({
            width,
            type,
            version: (candidate ? ["3.4", "3.5"] : ["3.3", "3.4"])[version],
            openings: batches,
            under30s: all.filter((t) => t.ms < 30000).length,
            entries: all.length,
            firstCorrections: all
              .filter((t) => t.first)
              .reduce((sum, t) => sum + t.extra, 0),
            first: median(all.filter((t) => t.first)),
            repeat: median(repeat),
            corrections: repeat.reduce((sum, t) => sum + t.extra, 0),
            max: Math.max(...all.map((t) => t.ms)),
          }),
        );
      }
} finally {
  await browser.close();
}
