import { test, expect } from "@playwright/test";
import { apps } from "../src/app/registry";
test("mobile capture keeps types private, guards close and survives simulated keyboard height", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto("/app/settings");
  await page.getByLabel(/Keep the latest/).check();
  await page.goto("/app");
  await page.getByRole("button", { name: "Expense", exact: true }).click();
  const d = page.getByRole("dialog"),
    title = d.getByLabel("Title"),
    kind = d.getByLabel("Capture type");
  await expect(d.getByLabel("Amount")).toBeFocused();
  await d.getByLabel("Amount").fill("42.50");
  await title.fill("Private test expense");
  await kind.selectOption("Task");
  await expect(title).toHaveValue("");
  await title.fill("Weekly task");
  await kind.selectOption("Note");
  await expect(title).toHaveValue("Weekly task");
  await kind.selectOption("Expense");
  await expect(title).toHaveValue("Private test expense");
  await expect(d.getByLabel("Amount")).toHaveValue("42.50");
  await page.setViewportSize({ width: 740, height: 320 });
  await d.getByText("Details", { exact: true }).click();
  await d.getByLabel("Category").fill("Travel");
  await page.setViewportSize({ width: 320, height: 370 });
  expect(await d.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  expect(
    await page.evaluate(() => JSON.stringify([sessionStorage, localStorage])),
  ).not.toContain("Private test expense");
  await page.keyboard.press("Escape");
  await expect(d.getByText(/^Unsaved entries ·/)).toContainText("Expense");
  await d.getByText("Keep editing").click();
  await expect(title).toHaveValue("Private test expense");
  await d.getByText("Cancel", { exact: true }).click();
  await d.getByText("Discard all unsaved entries").click();
  await expect(d).toHaveCount(0);
  expect(
    await page.evaluate(() => sessionStorage.getItem("will.capture.draft")),
  ).toBeNull();
  await page.reload();
  await page.getByRole("button", { name: "Expense", exact: true }).click();
  await expect(title).toHaveValue("");
  await expect(d.getByLabel("Amount")).toHaveValue("");
});
test("composition and multiline Enter stay in the editor, failures preserve input, repeated submit writes once", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Task", exact: true }).click();
  const d = page.getByRole("dialog"),
    title = d.getByLabel("Title");
  await title.fill("记录进度");
  await title.dispatchEvent("compositionstart");
  await title.press("Enter");
  await title.dispatchEvent("compositionend");
  await expect(title).toHaveValue("记录进度");
  await d.getByText("Details", { exact: true }).click();
  const area = d.getByLabel("Additional details");
  await area.fill("one");
  await area.press("End");
  await area.press("Enter");
  await expect(area).toHaveValue("one\n");
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = original;
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await title.press("Enter");
  await expect(d.getByRole("status")).toContainText("Could not save");
  const retry = d.getByRole("button", { name: "Retry" });
  await expect(retry).toBeFocused();
  await expect(retry).toHaveAccessibleDescription(/Your entry is still here/);
  await expect(title).toHaveValue("记录进度");
  await d.locator("form").evaluate((f: HTMLFormElement) => {
    f.requestSubmit();
    f.requestSubmit();
  });
  await expect(d.getByRole("status")).toHaveText("Task saved.");
  await page.keyboard.press("Escape");
  await expect(page.getByText("0 of 1 complete today")).toBeVisible();
});
test("Back and in-app routes respect unsaved report edits and a local copy survives reload", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByText("Review today in Journal", { exact: false }).click();
  const editor = page.getByLabel("Editable report");
  await editor.fill("Local synthetic edits");
  await expect(
    page.getByText("Unsaved changes", { exact: true }),
  ).toBeVisible();
  const routeDenied = page.waitForEvent("dialog").then((d) => d.dismiss());
  await page
    .getByRole("link", { name: "Overview", exact: true })
    .first()
    .click();
  await expect(editor).toHaveValue("Local synthetic edits");
  await routeDenied;
  const denied = page.waitForEvent("dialog").then((d) => d.dismiss());
  await page.evaluate(() => history.back());
  await denied;
  await expect(editor).toHaveValue("Local synthetic edits");
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain("Local synthetic edits");
  await page.getByRole("button", { name: /Save a copy ·/ }).click();
  await expect(page.getByText(/Saved here at/)).toBeVisible();
  await page.reload();
  await page.getByText("Saved reports", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: /Local synthetic edits/ }),
  ).toBeVisible();
});
test("phone bar is opt-in, has one search and exposes all routes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/app/settings");
  await expect(page.getByLabel("Open menu")).toBeVisible();
  const dir = process.env.V33_EVIDENCE;
  async function sample(name: string) {
    if (!dir) return;
    await page.goto("/app");
    await page.getByText("This browser has no local records").waitFor();
    await page.screenshot({
      path: dir + "/" + name + ".png",
      animations: "disabled",
    });
    if (name === "phone-bar") {
      await page.getByRole("button", { name: "Expense", exact: true }).click();
      await page.getByLabel("Amount (MYR)").waitFor();
      await page.screenshot({
        path: dir + "/expense.png",
        animations: "disabled",
      });
      await page.keyboard.press("Escape");
    }
    await page.goto("/app/settings");
  }
  await sample("phone-default");
  await page.getByLabel("Preview bottom navigation").check();
  await sample("phone-bar");
  await expect(page.getByRole("button", { name: /Search/ })).toHaveCount(1);
  const bar = page.getByRole("navigation", { name: "Phone shortcuts" });
  expect((await bar.boundingBox())!.height).toBeLessThan(72);
  await bar.getByText("More").click();
  const nav = page.getByRole("dialog", { name: "Navigation" });
  for (const app of apps)
    await expect(nav.locator('a[href="' + app.route + '"]')).toHaveCount(1);
  await page.keyboard.press("Escape");
  await bar.getByText("Tasks").click();
  await expect(page).toHaveURL(/life\/calendar/);
  await bar.getByText("Search").click();
  await expect(
    page.getByRole("dialog", { name: "Search workspace" }),
  ).toBeVisible();
});

test("Undo keeps a concurrent edit even when the timestamp did not change", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Note", exact: true }).click();
  const form = page.getByRole("dialog");
  await form.getByLabel("Title").fill("Initial");
  await form.getByText("Save note").click();
  await form.getByText("Note saved.").waitFor();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("will-local-demo");
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction("rows", "readwrite"),
            rows = tx.objectStore("rows");
          const read = rows.getAll();
          read.onsuccess = () => {
            const r = read.result[0];
            r.v.title = "Edited";
            rows.put(r);
          };
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onabort = () => reject(Error("Mutation failed"));
        };
      }),
  );
  await form.getByText("Undo save").click();
  await expect(form.getByRole("status")).toContainText("Record changed");
  await page.goto("/app/vault");
  await expect(page.getByText("Edited", { exact: true }).first()).toBeVisible();
});
