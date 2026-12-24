import AxeBuilder from "@axe-core/playwright";
import { fits, setKeyboard } from "./keyboardViewport";
import { test, expect } from "@playwright/test";
test("replacement actions retain edits and date until a choice is made", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/app/work/journal");
  const editor = page.getByLabel("Editable report"),
    date = page.getByLabel("Review date");
  const original = await date.inputValue();
  await editor.fill("Previously saved");
  await page.getByRole("button", { name: /Save a copy ·/ }).click();
  await page.getByText(/Saved here at/).waitFor();
  await page.getByText("Saved reports", { exact: true }).click();
  const text = "Unfinished 完成工作\nSecond line";
  await editor.fill(text);
  const dialog = page.getByRole("dialog", { name: "Keep your report edits?" });
  for (const name of [
    "Monthly 月报",
    "Weekly 周报",
    "Daily 日结",
    "Clear preview",
    /Previously saved/,
  ]) {
    await page.getByRole("button", { name }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(editor).toHaveValue(text);
    await expect(date).toHaveValue(original);
  }
  await date.fill("2025-06-01");
  await dialog.getByText("Keep editing").click();
  await expect(editor).toBeFocused();
  await expect(date).toHaveValue(original);
  await date.fill("2025-06-01");
  await dialog.getByRole("button", { name: "Save a copy" }).click();
  await expect(date).toHaveValue("2025-06-01");
  await expect(editor).toHaveValue("");
  await expect(page.getByRole("button", { name: /Unfinished/ })).toContainText(
    original,
  );
  await editor.fill("Discard me");
  await page.getByText("Daily 日结").click();
  await dialog.getByText("Discard edits").click();
  await expect(editor).toHaveValue(/Daily/);
});
test("failed save during selected weekly review leaves draft and selection intact", async ({
  page,
}) => {
  await page.goto("/app/work/journal");
  await page.getByText("Add journal entry").click();
  await page.getByLabel("Completed work").fill("Example");
  await page.getByText("Save record").click();
  await page.getByText(/^Weekly review ·/).click();
  await page.getByText("Show weekly sources").click();
  const choice = page.getByLabel(/Journal · Example/);
  await choice.check();
  const editor = page.getByLabel("Editable report");
  await editor.fill("Keep this text");
  await page.getByText(/Preview weekly review/).click();
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException("Quota", "QuotaExceededError");
    };
  });
  const dialog = page.getByRole("dialog", { name: "Keep your report edits?" });
  await dialog.getByRole("button", { name: "Save a copy" }).click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await dialog.getByText("Keep editing").click();
  await expect(editor).toHaveValue("Keep this text");
  await expect(choice).toBeChecked();
});

test("enlarged bilingual reports preserve keyboard focus with a short viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/app/work/journal");
  await page.addStyleTag({
    content: "html {font-size: 24px !important} #draft-choice {font-size:2rem}",
  });
  const editor = page.getByLabel("Editable report");
  const draft =
    "Monthly review 每月工作总结 " +
    "长期项目测试".repeat(40) +
    "unbroken".repeat(30);
  await editor.fill(draft);
  const monthly = page.getByRole("button", { name: "Monthly 月报" });
  await monthly.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Keep your report edits?" });
  await setKeyboard(page, 275, 15);
  await fits(dialog);
  await expect(
    dialog.getByRole("button", { name: "Keep editing" }),
  ).toBeFocused();
  expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(
    true,
  );
  await page.keyboard.press("Tab");
  await expect(
    dialog.getByRole("button", { name: "Save a copy" }),
  ).toBeFocused();
  expect(
    (
      await new AxeBuilder({ page }).include("dialog[open]").analyze()
    ).violations.map((v) => v.id),
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue(draft);
  await setKeyboard(page, 640);
  await page.getByRole("button", { name: /Save a copy ·/ }).click();
  await page.getByText(/Saved here at/).waitFor();
  await page.getByText("Saved reports", { exact: true }).click();
  await expect(
    page.getByRole("button", { name: /Monthly review/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
