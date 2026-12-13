import { test, expect } from "@playwright/test";
test("daily captures persist, recover opted-in drafts and support undo", async ({
  page,
}) => {
  await page.goto("/app/settings");
  await page.getByLabel(/Keep the latest/).check();
  const open = () =>
    page.getByRole("button", { name: "Quick capture" }).click();
  await open();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill("Write synthetic recap");
  await page.reload();
  await open();
  await dialog.getByText("Recover task draft").click();
  await dialog.getByText("Save task").click();
  await expect(dialog.getByRole("status")).toHaveText("Task saved.");
  await page.keyboard.press("Escape");
  await page.goto("/app");
  await expect(page.getByText("0 / 1 done today")).toBeVisible();
  await expect(page.getByText("Write synthetic recap")).toHaveCount(0);
  await page.getByLabel("Mask private previews").click();
  await expect(page.getByText(/Write synthetic recap/)).toBeVisible();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByText("1 / 1 done today")).toBeVisible();
  await page.getByRole("button", { name: "Expense", exact: true }).click();
  await dialog.getByLabel("Title").fill("Lunch");
  await dialog.getByLabel("Amount").fill("3.05");
  await dialog.getByText("Save expense").click();
  await expect(dialog.getByRole("status")).toHaveText("Expense saved.");
  await dialog.getByText("Undo save").click();
  await expect(dialog.getByRole("status")).toHaveText("Save undone.");
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByText("RM 0.00")).toBeVisible();
});
