import { test, expect, type Page } from "@playwright/test";
import { records } from "./records";

test.use({ viewport: { width: 390, height: 740 }, hasTouch: true });
const button = (p: Page, name: string) =>
  p.getByRole("button", { name, exact: true });
const stored = (p: Page) =>
  p.evaluate(() => !!sessionStorage.getItem("will.capture.draft"));
async function open(p: Page, type = "Task") {
  await p.goto("/app");
  await button(p, type).tap();
  return p.getByRole("dialog");
}
async function drafts(p: Page) {
  await p.goto("/app/settings");
  await p.getByLabel(/Keep the latest/).check();
}
test("keep, cancel and discard apply to the matching tab draft across reload", async ({
  page,
}) => {
  await drafts(page);
  const d = await open(page);
  const title = d.getByLabel("Title");
  await title.fill("行程 Trip");
  await page.keyboard.press("Escape");
  await expect(button(page, "Keep editing")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(title).toHaveValue("行程 Trip");
  await button(page, "Cancel").tap();
  await button(page, "Close and keep tab draft").tap();
  await expect(d).toHaveCount(0);
  await open(page, "Expense");
  await d.getByLabel("Amount").fill("1.20");
  await button(page, "Close").tap();
  await expect(button(page, "Close and keep tab draft")).toHaveCount(0);
  await button(page, "Discard unsaved entry").tap();
  await open(page);
  await button(page, "Recover task draft").tap();
  await expect(title).toHaveValue("行程 Trip");
  await button(page, "Close").tap();
  await button(page, "Discard this draft").tap();
  await expect(d).toHaveCount(0);
  expect(await stored(page)).toBe(false);
  await open(page);
  await expect(button(page, "Recover task draft")).toHaveCount(0);
  expect(await records(page)).toHaveLength(0);
});
test("a blocked draft removal never claims success or closes the editor", async ({
  page,
}) => {
  await drafts(page);
  const d = await open(page, "Note");
  await d.getByLabel("Title").fill("Draft");
  await page.evaluate(() => {
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (key) {
      if (key === "will.capture.draft") {
        Storage.prototype.removeItem = remove;
        throw Error("blocked");
      }
      return remove.call(this, key);
    };
  });
  await button(page, "Close").tap();
  await button(page, "Discard this draft").tap();
  await expect(d.getByRole("alert")).toContainText("may still");
  expect(await stored(page)).toBe(true);
  await button(page, "Keep editing").tap();
  await expect(d.getByLabel("Title")).toHaveValue("Draft");
  await button(page, "Close").tap();
  await button(page, "Discard this draft").tap();
  expect(await stored(page)).toBe(false);
});
test("opting out removes a retained draft and Chinese decisions fit at 320px", async ({
  page,
}) => {
  await drafts(page);
  await page.evaluate(() => localStorage.setItem("will.language", "中文"));
  await page.setViewportSize({ width: 320, height: 480 });
  const d = await open(page);
  await d.getByLabel("Title").fill("测试");
  await page.keyboard.press("Escape");
  await expect(button(page, "继续编辑")).toBeFocused();
  expect(await d.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  await button(page, "关闭并保留此标签页草稿").tap();
  await page.goto("/app/settings");
  await page.getByLabel(/Keep the latest/).uncheck();
  await expect.poll(() => stored(page)).toBe(false);
  await open(page);
  await expect(button(page, "Recover task draft")).toHaveCount(0);
});
async function december(p: Page) {
  await p.clock.install({ time: new Date("2026-12-31T15:59:45Z") });
  const d = await open(p, "Expense");
  const date = d.locator("input[type=date]");
  await expect(date).toHaveValue("2026-12-31");
  return { d, date, month: p.getByLabel("Spending month") };
}
test("explicitly keeping a converted draft recovers the chosen type", async ({
  page,
}) => {
  await drafts(page);
  const d = await open(page);
  await d.getByLabel("Title").fill("Task to note");
  await d.getByLabel("Capture type").selectOption("Note");
  await button(page, "Close").tap();
  await button(page, "Close and keep tab draft").tap();
  await open(page);
  await button(page, "Recover note draft").tap();
  await expect(d.getByLabel("Capture type")).toHaveValue("Note");
  await expect(d.getByLabel("Title")).toHaveValue("Task to note");
});
test("midnight during retry preserves the original date and writes once", async ({
  page,
}) => {
  const { d, date } = await december(page);
  await d.getByLabel("Amount").fill("1.23");
  await d.getByLabel("Title").fill("Dinner");
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = put;
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await d.getByLabel("Title").press("Enter");
  await expect(button(page, "Retry")).toBeFocused();
  await page.clock.fastForward(45000);
  await expect(date).toHaveValue("2026-12-31");
  await button(page, "Retry").tap();
  await expect(d.getByRole("status")).toContainText("Expense saved");
  expect((await records(page)).map((r) => r.v.date)).toEqual(["2026-12-31"]);
  await expect(date).toHaveValue("2027-01-01");
});
test("an untouched form and default spending month follow local midnight", async ({
  page,
}) => {
  const { d, date, month } = await december(page);
  await page.clock.fastForward(45000);
  await expect(date).toHaveValue("2027-01-01");
  await expect(month).toHaveValue("2027-01");
  await d.getByLabel("Amount").fill("12.50");
  await d.getByLabel("Title").fill("午餐 Lunch");
  await d.getByLabel("Title").press("Enter");
  await expect(d.getByRole("status")).toContainText("Expense saved");
  expect((await records(page)).map((r) => [r.v.date, r.v.amount])).toEqual([
    ["2027-01-01", "12.50"],
  ]);
});
test("a selected month and manually dated or parked entry survive resume", async ({
  page,
}) => {
  const { d, date, month } = await december(page);
  await button(page, "Close").tap();
  await month.fill("2026-09");
  await button(page, "Expense").tap();
  await date.fill("2026-11-01");
  await d.getByLabel("Capture type").selectOption("Task");
  await d.getByLabel("Title").fill("Other task");
  await page.clock.fastForward(45000);
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
  await d.getByLabel("Capture type").selectOption("Expense");
  await expect(date).toHaveValue("2026-11-01");
  await expect(month).toHaveValue("2026-09");
});
test("an in-progress expense can keep yesterday or explicitly use today", async ({
  page,
}) => {
  const { d, date } = await december(page);
  await d.getByLabel("Amount").fill("4.30");
  await page.clock.fastForward(45000);
  await expect(date).toHaveValue("2026-12-31");
  await button(page, "Use 2027-01-01").tap();
  await expect(date).toHaveValue("2027-01-01");
  await page.clock.fastForward(86400000);
  await expect(date).toHaveValue("2027-01-01");
  await expect(d.getByLabel("Amount")).toHaveValue("4.30");
});
