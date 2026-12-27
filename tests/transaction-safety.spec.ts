import { test, expect, type Page } from "@playwright/test";
import type { Row } from "../src/database/store";

async function readKinds(page: Page) {
  return page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const req = indexedDB.open("will-local-demo");
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result;
          const read = db.transaction("rows").objectStore("rows").getAll();
          read.onsuccess = () =>
            resolve(read.result.map((r: Row) => r.kind).sort());
          read.onerror = () => reject(read.error);
          db.close();
        };
      }),
  );
}

test("an audit failure cannot leave a plan saved behind a retry message", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("will.codexPlanning", "true");
    localStorage.setItem("will.codingAudit", "true");
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (record: Row, key?: IDBValidKey) {
      if (record.kind === "codexAudit") {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Synthetic failure", "QuotaExceededError");
      }
      return put.call(this, record, key);
    };
  });
  await page.goto("/app/lab/codex");
  await page.getByRole("button", { name: "Run Codex" }).click();
  const editor = page.getByLabel("Coding prompt");
  const save = page.getByRole("button", { name: "Save here" });
  await editor.fill("Synthetic review");
  await save.click();
  await expect(page.getByText(/Could not save this plan/)).toBeVisible();
  await expect(editor).toHaveValue("Synthetic review");
  expect(await readKinds(page)).toEqual([]);
  await save.click();
  await expect(page.getByText(/Saved in Tasks/)).toBeVisible();
  expect(await readKinds(page)).toEqual(["codexAudit", "codexTask"]);
});

async function linkRecord(
  page: Page,
  kind: "journal" | "revision" | "agenda",
  successor = false,
) {
  await page.evaluate(
    ({ kind, successor }) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("will-local-demo");
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction("rows", "readwrite"),
            table = tx.objectStore("rows");
          const read = table.getAll();
          read.onsuccess = () => {
            const rows: Row[] = read.result;
            const original = successor
              ? rows.find(
                  (r) => r.id === rows.find((t) => t.v.successor)?.v.successor,
                )
              : rows[0];
            if (!original) {
              tx.abort();
              return;
            }
            const v = {
              title: "Related synthetic row",
              date: original.v.date,
            };
            if (kind === "journal")
              Object.assign(v, {
                sourceIds: original.id,
                sourceTimes: original.updated,
              });
            else if (kind === "revision")
              Object.assign(v, {
                source: original.id,
                body: "Synthetic previous body",
                asof: original.updated,
              });
            else
              Object.assign(v, {
                type: "Task",
                priority: "Normal",
                status: "Done",
                successor: original.id,
              });
            table.add({
              kind,
              id: crypto.randomUUID(),
              v,
              updated: new Date().toISOString(),
            });
          };
          tx.oncomplete = () => resolve();
          tx.onabort = () => reject(tx.error);
          db.close();
        };
      }),
    { kind, successor },
  );
}

for (const dependency of ["journal", "revision", "agenda"] as const) {
  test(
    "undo protects a newly linked capture · " + dependency,
    async ({ page }) => {
      await page.goto("/app");
      const type = dependency === "agenda" ? "Task" : "Note";
      await page.getByRole("button", { name: type, exact: true }).click();
      const d = page.getByRole("dialog");
      await d.getByLabel("Title").fill("Synthetic capture");
      await d.getByText("Save " + type.toLowerCase(), { exact: true }).click();
      await expect(d.getByRole("status")).toHaveText(type + " saved.");
      const initial = await readKinds(page);
      await linkRecord(page, dependency);
      await d.getByText("Undo save", { exact: true }).click();
      await expect(d.getByRole("status")).toContainText("linked");
      expect(await readKinds(page)).toEqual([...initial, dependency].sort());
    },
  );
}

async function completeWeekly(page: Page) {
  await page.goto("/app/life/calendar");
  await page.getByText("Add task").click();
  const form = page.locator("form[data-kind=agenda]");
  await form.getByLabel("Title").fill("Synthetic recurrence");
  await form
    .getByRole("combobox", { name: "Repeat", exact: true })
    .selectOption("Weekly");
  await form.getByText("Save record").click();
  await expect(
    page.getByRole("heading", { name: "Synthetic recurrence" }),
  ).toBeVisible();
  await page.goto("/app");
  await page.getByRole("button", { name: "Done", exact: true }).click();
  const undo = page.getByText("Undo completion", { exact: true });
  await expect(undo).toBeVisible();
  await expect.poll(() => readKinds(page)).toEqual(["agenda", "agenda"]);
  return undo;
}
test("undo completion removes an unreferenced successor", async ({ page }) => {
  const undo = await completeWeekly(page);
  await undo.click();
  await expect(undo).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Done", exact: true }),
  ).toBeVisible();
  expect(await readKinds(page)).toEqual(["agenda"]);
});
test("undo completion preserves a successor already linked to a journal", async ({
  page,
}) => {
  const undo = await completeWeekly(page);
  await linkRecord(page, "journal", true);
  let message = "";
  page.on("dialog", async (d) => {
    message = d.message();
    await d.accept();
  });
  await undo.click();
  await expect.poll(() => message, { timeout: 2500 }).toContain("linked");
  expect(await readKinds(page)).toEqual(["agenda", "agenda", "journal"]);
});
