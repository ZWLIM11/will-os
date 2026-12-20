import { expect, test, type Page } from "@playwright/test";
test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  reducedMotion: "reduce",
});
async function rejectWrite(page: Page) {
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = original;
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
}
for (const type of ["Task", "Expense"]) {
  test(
    "repeat " +
      type +
      " after touch and keyboard saves without carrying details",
    async ({ page }) => {
      await page.goto("/app");
      await page.getByRole("button", { name: type, exact: true }).tap();
      const d = page.getByRole("dialog"),
        title = d.getByLabel("Title"),
        amount = d.getByLabel("Amount"),
        first = type === "Task" ? title : amount,
        date = d.getByLabel(/date/i);
      const today = await date.inputValue();
      for (let i = 0; i < 3; i++) {
        await expect(first).toBeFocused();
        await expect(title).toHaveValue("");
        await expect(date).toHaveValue(today);
        if (type === "Expense") {
          await expect(amount).toHaveValue("");
          if (!i) {
            await amount.fill("-1");
            await d.getByText("Save expense").tap();
            await expect(d.getByRole("status")).toContainText(
              "Enter a valid MYR amount",
            );
            await expect(amount).toBeFocused();
          }
          await amount.fill("3.25");
        }
        await title.fill("旅行 " + i);
        if (!i) await d.getByText("Details", { exact: true }).tap();
        const detail = d.locator("textarea");
        await expect(detail).toHaveValue("");
        await detail.fill("Test");
        if (i === 1) await title.press("Enter");
        else await d.getByText("Save " + type.toLowerCase()).tap();
        await expect(d.getByRole("status")).toContainText(type + " saved");
        if (!i && process.env.V34_EVIDENCE)
          await page.screenshot({
            path: process.env.V34_EVIDENCE + "/next-" + type + ".png",
          });
        await expect(first).toBeFocused();
        await expect(title).toHaveValue("");
      }
      await page.keyboard.press("Escape");
      await expect(d).toHaveCount(0);
    },
  );
}
for (const [from, to] of [
  ["Task", "Note"],
  ["Note", "Task"],
]) {
  test(
    "only clear the converted " + from + " draft after commit",
    async ({ page }) => {
      await page.goto("/app/settings");
      await page.getByLabel(/Keep the latest/).check();
      await page.getByRole("button", { name: "Quick capture" }).click();
      const d = page.getByRole("dialog"),
        choose = d.getByLabel("Capture type"),
        title = d.getByLabel("Title");
      if (from === "Note") await choose.selectOption(from);
      await title.fill("处理中");
      await choose.selectOption("Expense");
      await d.getByLabel("Amount").fill("1.05");
      await title.fill("Other");
      await d.getByText("Save expense").tap();
      await expect(d.getByRole("status")).toContainText("Expense saved");
      const recover = d.getByText("Recover " + from.toLowerCase() + " draft");
      await expect(recover).toBeVisible();
      await choose.selectOption(from);
      await choose.selectOption(to);
      await expect(title).toHaveValue("处理中");
      await rejectWrite(page);
      await title.press("Enter");
      await expect(d.getByRole("status")).toContainText("Could not save");
      await expect(recover).toBeVisible();
      await expect(title).toHaveValue("处理中");
      await d.getByRole("button", { name: "Retry" }).tap();
      await expect(d.getByRole("status")).toContainText(to + " saved");
      await expect(recover).toHaveCount(0);
      await page.reload();
      await page.getByRole("button", { name: "Quick capture" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await expect(recover).toHaveCount(0);
      expect(
        await page.evaluate(() => sessionStorage.getItem("will.capture.draft")),
      ).toBeNull();
    },
  );
}
test("a rejected report retains the original selection and date", async ({
  page,
}) => {
  await page.goto("/app/work/journal");
  const editor = page.getByLabel("Editable report"),
    date = page.getByLabel("Review date");
  await date.fill("2025-02-01");
  await editor.fill("Bilingual 记录");
  await editor.evaluate((el: HTMLTextAreaElement) =>
    el.setSelectionRange(3, 8, "backward"),
  );
  await rejectWrite(page);
  await page.getByRole("button", { name: /Save a copy ·/ }).tap();
  await expect(page.getByText(/Your text is still here/)).toBeVisible();
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue("Bilingual 记录");
  expect(
    await editor.evaluate((el: HTMLTextAreaElement) => [
      el.selectionStart,
      el.selectionEnd,
      el.selectionDirection,
    ]),
  ).toEqual([3, 8, "backward"]);
  await expect(date).toHaveValue("2025-02-01");
  await expect(page.getByText(/Saved here at/)).toHaveCount(0);
});
test("ten forced closures reopen only the confirmed bilingual copy with original date", async ({
  context,
}) => {
  test.setTimeout(100000);
  for (let i = 1; i <= 10; i++) {
    const date = "2025-02-" + String(i).padStart(2, "0");
    const text = "Day " + i + " 记录\n第二行 · Original";
    const page = await context.newPage();
    await page.goto("/app/work/journal");
    await page.getByLabel("Review date").fill(date);
    const editor = page.getByLabel("Editable report");
    await editor.fill(text);
    await page.getByRole("button", { name: /Save a copy ·/ }).click();
    await expect(page.getByText(/Saved here at/)).toBeVisible();
    if (i === 1 && process.env.V34_EVIDENCE)
      await page.screenshot({ path: process.env.V34_EVIDENCE + "/report.png" });
    await editor.fill(text + "未保存");
    await expect(page.getByText(/Unsaved changes since/)).toBeVisible();
    await page.close({ runBeforeUnload: false });
    const check = await context.newPage();
    await check.goto("/app/work/journal");
    await check.getByText("Saved reports", { exact: true }).click();
    await check
      .getByRole("button", { name: new RegExp("Day " + i + " 记录") })
      .click();
    await expect(check.getByLabel("Review date")).toHaveValue(date);
    await expect(check.getByLabel("Editable report")).toHaveValue(text);
    await expect(check.getByText(/Saved here at/)).toBeVisible();
    await check.close();
  }
});
