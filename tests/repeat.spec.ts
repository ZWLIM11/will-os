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
// A soft keyboard can shrink only the visual viewport, leaving 100dvh unchanged.
async function keyboard(page: Page, height: number, offset = 0) {
  await page.evaluate(
    ({ height, offset }) => {
      const viewport = window.visualViewport!;
      Object.defineProperties(viewport, {
        height: { configurable: true, value: height },
        offsetTop: { configurable: true, value: offset },
      });
      viewport.dispatchEvent(new Event("resize"));
      viewport.dispatchEvent(new Event("scroll"));
    },
    { height, offset },
  );
}
test("phone keyboard keeps Save reachable while the layout viewport stays tall", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Expense", exact: true }).tap();
  const d = page.getByRole("dialog");
  await d.getByLabel("Amount").fill("12.50");
  await d.getByLabel("Title").fill("午餐 Lunch");
  const save = d.getByText("Save expense");
  for (const [height, offset] of [
    [380, 0],
    [335, 40],
    [844, 0],
  ]) {
    await keyboard(page, height, offset);
    await expect
      .poll(() =>
        save.evaluate((el) => {
          const r = el.getBoundingClientRect(),
            v = window.visualViewport!;
          return r.top >= v.offsetTop && r.bottom <= v.offsetTop + v.height;
        }),
      )
      .toBe(true);
    await expect(d.getByLabel("Title")).toBeFocused();
    await expect
      .poll(() =>
        d.evaluate((el) => {
          const field = document.activeElement!.getBoundingClientRect();
          const bar = el
            .querySelector(".capture-actions")!
            .getBoundingClientRect();
          return (
            field.top >= visualViewport!.offsetTop && field.bottom <= bar.top
          );
        }),
      )
      .toBe(true);
  }
});
test("a short keyboard viewport keeps the field above the actions at large text and landscape widths", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Expense", exact: true }).tap();
  const d = page.getByRole("dialog");
  await d.getByLabel("Amount").fill("12.50");
  const title = d.getByLabel("Title");
  await title.fill("午餐 Lunch");
  for (const [width, height, size] of [
    [320, 300, 100],
    [320, 330, 200],
    [740, 210, 100],
  ]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(
      (size) => (document.documentElement.style.fontSize = size + "%"),
      size,
    );
    await keyboard(page, height);
    await expect
      .poll(() =>
        d.evaluate((el) => {
          const field = document.activeElement!.getBoundingClientRect();
          const bar = el
            .querySelector(".capture-actions")!
            .getBoundingClientRect();
          return (
            field.top >= 0 &&
            field.bottom <= bar.top &&
            bar.bottom <= window.visualViewport!.height &&
            el.scrollWidth <= el.clientWidth
          );
        }),
      )
      .toBe(true);
    await expect(title).toBeFocused();
  }
});
test("Chinese retry stays available after repeated failed writes", async ({
  page,
}) => {
  await page.goto("/app/settings");
  await page.getByLabel("Report language").selectOption("中文");
  await page.goto("/app");
  await page.getByRole("button", { name: "Expense", exact: true }).tap();
  const d = page.getByRole("dialog"),
    amount = d.getByLabel("Amount");
  await amount.fill("1e2");
  await d.getByLabel("Title").fill("午餐 Lunch");
  await d.getByText("Save expense").tap();
  await expect(amount).toHaveAccessibleDescription(/请输入有效的马币金额/);
  await amount.fill("12.50");
  const retry = d.getByRole("button", { name: "重试" });
  for (const button of [d.getByText("Save expense"), retry]) {
    await rejectWrite(page);
    await button.tap();
    await expect(retry).toBeFocused();
    await expect(retry).toHaveAccessibleDescription(/未能保存/);
    await expect(amount).toHaveValue("12.50");
  }
  await retry.press("Enter");
  await expect(amount).toHaveValue("");
  await expect(amount).toBeFocused();
  await expect(retry).toHaveCount(0);
});
test("nondecimal MYR input gives field guidance instead of a storage retry", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Expense", exact: true }).tap();
  const dialog = page.getByRole("dialog");
  const amount = dialog.getByLabel("Amount");
  await amount.fill("1e2");
  await dialog.getByLabel("Title").fill("Synthetic");
  await dialog.getByText("Save expense").tap();
  await expect(dialog.getByRole("status")).toContainText(
    "Enter a valid MYR amount",
  );
  await expect(amount).toBeFocused();
  await expect(amount).toHaveAccessibleDescription(/Enter a valid MYR amount/);
  await expect(amount).toHaveAttribute("aria-invalid", "true");
  await amount.fill("9.90");
  await expect(amount).not.toHaveAttribute("aria-invalid", "true");
  await expect(dialog.getByRole("button", { name: "Retry" })).toHaveCount(0);
});
for (const type of ["Task", "Expense"]) {
  test(
    "failure keeps Retry, date and bilingual input together · " + type,
    async ({ page }) => {
      await page.goto("/app/settings");
      await page.getByLabel(/Keep the latest/).check();
      await page.goto("/app");
      await page.getByRole("button", { name: type, exact: true }).tap();
      const d = page.getByRole("dialog"),
        title = d.getByLabel("Title"),
        amount = d.getByLabel("Amount");
      const text = type === "Task" ? "整理收据 Review receipts" : "午餐 Lunch";
      if (type === "Expense") await amount.fill("12.50");
      await title.fill(text);
      await d.locator('input[type="date"]').fill("2026-08-12");
      await d.getByText("Details", { exact: true }).tap();
      await d.locator("textarea").fill("Synthetic detail");
      await keyboard(page, 350);
      await rejectWrite(page);
      await title.press("Enter");
      const retry = d.getByRole("button", { name: "Retry" });
      await expect(retry).toBeFocused();
      await expect(retry).toHaveAccessibleDescription(/Could not save/);
      await expect(d.getByRole("status")).toContainText(
        "Your entry is still here",
      );
      await expect(title).toHaveValue(text);
      await expect(d.locator('input[type="date"]')).toHaveValue("2026-08-12");
      await expect(d.locator("textarea")).toHaveValue("Synthetic detail");
      if (type === "Expense") {
        await expect(amount).toHaveValue("12.50");
        expect(
          await page.evaluate(() =>
            sessionStorage.getItem("will.capture.draft"),
          ),
        ).toBeNull();
      }
      for (const control of [retry, d.getByRole("status")]) {
        await expect
          .poll(() =>
            control.evaluate((el) => {
              const r = el.getBoundingClientRect();
              return r.top >= 0 && r.bottom <= window.visualViewport!.height;
            }),
          )
          .toBe(true);
      }
      const snapshot = () =>
        page.evaluate(
          () =>
            new Promise<{ kind: string; v: Record<string, string> }[]>(
              (resolve, reject) => {
                const db = indexedDB.open("will-local-demo");
                db.onsuccess = () => {
                  const request = db.result
                    .transaction("rows")
                    .objectStore("rows")
                    .getAll();
                  request.onsuccess = () => resolve(request.result);
                  request.onerror = () => reject(request.error);
                  db.result.close();
                };
                db.onerror = () => reject(db.error);
              },
            ),
        );
      expect(await snapshot()).toHaveLength(0);
      await retry.evaluate((el: HTMLButtonElement) => {
        el.click();
        el.click();
      });
      await expect(d.getByRole("status")).toContainText(type + " saved");
      await expect(type === "Task" ? title : amount).toBeFocused();
      await expect(title).toHaveValue("");
      await expect(d.locator("textarea")).toHaveValue("");
      if (type === "Expense") await expect(amount).toHaveValue("");
      const rows = await snapshot();
      expect(rows).toHaveLength(1);
      expect(rows[0].kind).toBe(type === "Task" ? "agenda" : "finance");
      expect(rows[0].v.date).toBe("2026-08-12");
      expect(rows[0].v.title === text).toBe(true);
      if (type === "Expense") expect(rows[0].v.amount).toBe("12.50");
    },
  );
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
        date = d.locator('input[type="date"]');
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
