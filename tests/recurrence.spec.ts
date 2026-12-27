import { test, expect, type Page } from "@playwright/test";
import { records } from "./records";

async function weekly(page: Page, date = "2024-01-31", repeat = "Weekly") {
  await page.goto("/app/life/calendar");
  await page.getByText("Add task").click();
  const form = page.locator("form[data-kind=agenda]");
  await form.getByLabel("Title").fill("Synthetic schedule");
  await form.getByLabel("Date", { exact: true }).fill(date);
  await form
    .getByRole("combobox", { name: "Repeat", exact: true })
    .selectOption(repeat);
  await form.getByText("Save record").click();
  await expect(
    page.getByRole("heading", { name: "Synthetic schedule" }),
  ).toBeVisible();
  return form;
}
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });

for (const route of ["Edit", "Complete", "Today"]) {
  test(
    route + " schedules exactly one occurrence with the final fields",
    async ({ page }) => {
      test.setTimeout(60000);
      for (const [repeat, date, expected] of [
        ["Weekly", "2024-01-31", "2024-02-07"],
        ["Daily", "2024-02-29", "2024-03-01"],
        ["Monthly", "2024-01-31", "2024-02-29"],
        ["Yearly", "2024-02-29", "2025-02-28"],
        ["None", "2024-01-31", ""],
      ]) {
        const form = await weekly(
          page,
          route === "Edit" ? "2024-01-01" : date,
          route === "Edit" ? "None" : repeat,
        );
        if (route === "Edit") {
          await button(page, "Edit").click();
          await form.getByLabel("Date", { exact: true }).fill(date);
          await form
            .getByRole("combobox", { name: "Repeat", exact: true })
            .selectOption(repeat);
          await form
            .getByRole("combobox", { name: "Status", exact: true })
            .selectOption("Done");
          await form.getByText("Save record").click();
        } else if (route === "Today") {
          await page.goto("/app");
          await button(page, "Done").click();
        } else await button(page, "Complete").click();
        await expect(
          button(page, route === "Today" ? "Undo completion" : "Reopen"),
        ).toBeVisible();
        const rows = await records(page);
        expect(rows).toHaveLength(expected ? 2 : 1);
        const done = rows.find((r) => r.v.status === "Done")!;
        expect(done.v.completedOn).toBeTruthy();
        expect(done.v.date).toBe(date);
        if (expected) {
          const next = rows.find((r) => r.id === done.v.successor)!;
          expect(next.v).toMatchObject({
            date: expected,
            repeat,
            status: "Open",
          });
          expect(next.v.completedOn).toBeUndefined();
          await expect(
            page.getByText("Completed · Next due " + expected),
          ).toBeVisible();
        } else expect(done.v.successor).toBeUndefined();
        // Reset only this disposable test origin between independent cases.
        await page.evaluate(
          () =>
            new Promise<void>((resolve, reject) => {
              const db = indexedDB.open("will-local-demo");
              db.onsuccess = () => {
                const tx = db.result.transaction("rows", "readwrite");
                tx.objectStore("rows").clear();
                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(tx.error);
                db.result.close();
              };
            }),
        );
      }
    },
  );
}
test("a failed edit rolls back the successor and retry commits once", async ({
  page,
}) => {
  const form = await weekly(page);
  const initial = await records(page);
  await button(page, "Edit").click();
  await form
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("Done");
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (value.v?.status === "Done") {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Synthetic failure", "QuotaExceededError");
      }
      return put.call(this, value, key);
    };
  });
  await form.getByText("Save record").click();
  await expect(page.getByText(/Check the title/)).toBeVisible();
  expect(await records(page)).toEqual(initial);
  await form.getByText("Save record").click();
  await expect(button(page, "Reopen")).toBeVisible();
  expect(await records(page)).toHaveLength(2);
});
test("two tabs, repeated taps and reopening preserve the same successor", async ({
  page,
  context,
}) => {
  const form = await weekly(page);
  await button(page, "Edit").click();
  await form
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("Done");
  const peer = await context.newPage();
  await peer.goto("/app/life/calendar");
  peer.on("dialog", (d) => d.dismiss());
  await button(peer, "Complete").evaluate((el) => {
    (el as HTMLButtonElement).click();
    (el as HTMLButtonElement).click();
  });
  await expect(button(peer, "Reopen")).toBeVisible();
  await form.getByText("Save record").click();
  await expect(page.getByText(/Check the title/)).toBeVisible();
  const before = await records(page);
  expect(before).toHaveLength(2);
  await button(peer, "Reopen").click();
  await expect(button(peer, "Complete")).toHaveCount(2);
  await button(peer, "Complete").last().click();
  await expect(button(peer, "Reopen")).toBeVisible();
  const after = await records(page);
  expect(after.map((r) => r.id)).toEqual(before.map((r) => r.id));
  expect(after.find((r) => r.v.status === "Open")).toEqual(
    before.find((r) => r.v.status === "Open"),
  );
});

test("a linked occurrence keeps its own date after the earlier task is edited", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("will.language", "中文"));
  const form = await weekly(page);
  await button(page, "Complete").click();
  const scheduled = page.getByText("已完成 · 下次到期 2024-02-07");
  await expect(scheduled).toBeVisible();
  const original = page.locator("article").filter({ has: scheduled });
  const successor = (await records(page)).find((r) => r.v.status === "Open");
  await original.getByText("Edit", { exact: true }).click();
  await form.getByLabel("Title").fill("Edited historical title");
  await form
    .getByRole("combobox", { name: "Repeat", exact: true })
    .selectOption("Monthly");
  await form.getByText("Save record").click();
  await expect(
    page.getByRole("heading", { name: "Edited historical title" }),
  ).toBeVisible();
  await expect(scheduled).toBeVisible();
  const rows = await records(page);
  expect(rows).toHaveLength(2);
  expect(rows.find((r) => r.v.status === "Open")).toEqual(successor);
});
