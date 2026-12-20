import { test, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { ownerServer, verifier } from "../server/owner.mjs";
test("signed-in synthetic capture measurement", async ({ browser }) => {
  test.setTimeout(120000);
  const phrase = randomBytes(24).toString("hex"),
    server = ownerServer(await verifier(phrase), 4291);
  try {
    for (const width of [1440, 390]) {
      const p = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 920 },
        hasTouch: width === 390,
      });
      try {
        await p.goto("http://sanctuary.localhost:4291/login");
        await p.getByLabel("Owner passphrase").fill(phrase);
        await p.getByRole("button").click();
        await p.getByText("This browser has no local records").waitFor();
        const results: { type: string; ms: number; actions: number }[] = [];
        const dialog = p.getByRole("dialog");
        let actions = 0;
        const press = async (el: ReturnType<typeof p.locator>) => {
          actions++;
          if (width === 390) await el.tap();
          else await el.click();
        };
        for (let i = 0; i < 10; i++)
          for (const type of i % 2
            ? ["Task", "Expense"]
            : ["Expense", "Task"]) {
            actions = 0;
            const start = performance.now();
            await press(p.getByRole("button", { name: type, exact: true }));
            const title = dialog.getByLabel("Title");
            await title.waitFor();
            if (type === "Expense") {
              const amount = dialog.getByLabel("Amount");
              if (!(await amount.evaluate((e) => e === document.activeElement)))
                await press(amount);
              await p.keyboard.insertText("12.50");
            }
            if (!(await title.evaluate((e) => e === document.activeElement)))
              await press(title);
            await p.keyboard.insertText("Sample " + type + " " + i);
            if (type === "Task" && width === 1440) {
              actions++;
              await p.keyboard.press("Enter");
            } else
              await press(
                dialog.getByRole("button", {
                  name: "Save " + type.toLowerCase(),
                }),
              );
            await expect(dialog.getByRole("status")).toHaveText(
              type === "Expense" ? "Expense saved here." : type + " saved.",
            );
            results.push({
              type,
              ms: Math.round(performance.now() - start),
              actions,
            });
            await p.keyboard.press("Escape");
            await expect(dialog).toHaveCount(0);
          }
        const records = await p.evaluate(
          () =>
            new Promise<string[]>((resolve, reject) => {
              const req = indexedDB.open("will-local-demo");
              req.onsuccess = () => {
                const db = req.result;
                const query = db
                  .transaction("rows")
                  .objectStore("rows")
                  .getAll();
                query.onsuccess = () => {
                  resolve(query.result.map((r) => r.v.title));
                  db.close();
                };
                query.onerror = () => reject(Error());
              };
            }),
        );
        expect(records).toHaveLength(20);
        for (const type of ["Task", "Expense"]) {
          const trials = results
            .filter((r) => r.type === type)
            .sort((a, b) => a.ms - b.ms);
          const labels = records.filter((r) =>
            r.startsWith("Sample " + type + " "),
          );
          expect(new Set(labels).size).toBe(10);
          console.log(
            "Capture",
            width,
            type,
            "median ms",
            (trials[4].ms + trials[5].ms) / 2,
            "max",
            trials[9].ms,
            "actions",
            trials.reduce((a, b) => a + b.actions, 0) / 10,
            "under 30s",
            trials.filter((r) => r.ms < 30000).length,
          );
          expect(
            trials.filter((r) => r.ms < 30000).length,
          ).toBeGreaterThanOrEqual(9);
        }
      } finally {
        await p.close();
      }
    }
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
