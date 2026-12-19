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
  await page.getByText("Save report locally").click();
  await page.getByText("Report saved locally.").waitFor();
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
