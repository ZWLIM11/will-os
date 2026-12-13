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

test("recurrence creates one successor and note history restores an edit", async ({
  page,
}) => {
  await page.goto("/app/life/calendar");
  await page.getByText("Add task").click();
  const form = page.locator("form[data-kind=agenda]");
  await form.getByLabel("Title").fill("Synthetic weekly");
  await form.getByLabel("Repeat").selectOption("Weekly");
  await form.getByText("Save record").click();
  await page.getByText("Complete", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Synthetic weekly" }),
  ).toHaveCount(2);
  await page.goto("/app/vault");
  await page.getByText("Add note", { exact: true }).click();
  const note = page.locator("form[data-kind=note]");
  await note.getByLabel("Title").fill("Practice");
  await note.getByLabel("Markdown").fill("Original text");
  await note.getByText("Save record").click();
  await page.getByText("Edit", { exact: true }).click();
  await note.getByLabel("Markdown").fill("New text");
  await note.getByText("Save record").click();
  await page.getByText(/Revision history/).click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Restore text").click();
  await page.reload();
  await expect(
    page.getByText("Original text", { exact: true }).first(),
  ).toBeVisible();
});

test("palette, profile pins, alerts and silver theme", async ({ page }) => {
  await page.goto("/app");
  await expect(page.getByText("Welcome, Will.")).toBeVisible();
  await page.keyboard.press("Control+k");
  await page
    .getByRole("textbox", { name: "Search", exact: true })
    .fill("Add journal");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Capture type")).toHaveValue("Journal");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Notifications/ }).click();
  await page.getByText("Mark read").first().click();
  await page.getByText("Dismiss", { exact: true }).first().click();
  await expect(page.getByText("All caught up.")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/app/settings");
  await page.getByLabel("Theme").selectOption("Silver");
  await page.getByLabel("Pin app", { exact: true }).click();
  await page.goto("/app");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "Silver");
  await expect(page.locator(".chip").first()).toContainText("Settings");
});
