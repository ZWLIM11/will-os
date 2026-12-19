import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
test("synthetic Overview and recovery layouts", async ({ page }) => {
  test.setTimeout(90000);
  const dir = process.env.V33_EVIDENCE;
  if (dir) await mkdir(dir, { recursive: true });
  await page.goto("/app");
  await page.getByRole("button", { name: "Task", exact: true }).waitFor();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("will-local-demo");
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction("rows", "readwrite");
          const date = new Date().toLocaleDateString("sv-SE", {
            timeZone: "Asia/Kuala_Lumpur",
          });
          [
            "Review the weekly report",
            "Renew studio membership",
            "Prepare meeting notes",
          ].forEach((title, i) =>
            tx.objectStore("rows").put({
              id: crypto.randomUUID(),
              updated: new Date().toISOString(),
              kind: "agenda",
              v: {
                title,
                date,
                status: "Open",
                time: ["09:30", "12:00", "15:00"][i],
              },
            }),
          );
          tx.oncomplete = () => {
            db.close();
            localStorage.setItem("will.privacy", "false");
            resolve();
          };
          tx.onabort = () => reject(Error("Fixture"));
        };
      }),
  );
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    for (const [name, url] of [
      ["overview", "/app"],
      ["recovery", "/app/settings#recovery"],
    ]) {
      await page.goto(url);
      if (name === "overview")
        await page
          .getByText(/Review the weekly report/)
          .first()
          .waitFor();
      else {
        await page.getByText("agenda (3)", { exact: true }).waitFor();
        await page.locator("#recovery").evaluate((el) => el.scrollIntoView());
      }
      await page.waitForTimeout(400);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (dir)
        await page.screenshot({
          path: dir + "/" + name + "-" + width + ".png",
          animations: "disabled",
        });
    }
  }
});
