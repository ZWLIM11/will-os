import { test, expect } from "@playwright/test";
test("daily review is explicit, editable, stable after source deletion and safe to cancel", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: /^(Show|Hide) previews$/ }).click();
  const task = page.getByRole("button", { name: "Task", exact: true });
  await task.press("Enter");
  const form = page.getByRole("dialog");
  await expect(form.getByLabel("Title")).toBeFocused();
  await page.keyboard.insertText("Daily example");
  await page.keyboard.press("Enter");
  await expect(form.getByRole("status")).toHaveText("Task saved.");
  await page.keyboard.press("Escape");
  const done = page.getByRole("button", { name: "Done", exact: true });
  await done.click();
  await page.getByText("Undo completion").click();
  await done.click();
  await page.getByText("Review today in Journal").click();
  await page.getByLabel(/Completed · Daily example/).check();
  await page.getByText("Preview journal entry").click();
  const text = page.getByRole("textbox", { name: "Journal snapshot" });
  await expect(text).toHaveValue("Daily example");
  await page.getByText("Cancel review").click();
  await expect(page.getByText(/No matching records/)).toBeVisible();
  await page.getByLabel(/Completed · Daily example/).check();
  await page.getByText("Preview journal entry").click();
  await text.fill("My edited snapshot");
  await page.getByText("Save journal snapshot").click();
  await expect(
    page.getByRole("heading", { name: "My edited snapshot" }),
  ).toHaveCount(1);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "My edited snapshot" }),
  ).toBeVisible();
  await expect(page.getByLabel(/Completed · Daily example/)).toHaveCount(0);
  await page.goto("/app/life/calendar");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Daily example", { exact: true })).toHaveCount(0);
  await page.goto("/app/work/journal");
  await expect(page.getByText("Source unavailable")).toBeVisible();
  await page.getByText("Monthly 月报").click();
  await expect(page.getByLabel("Editable report")).toHaveValue(
    /My edited snapshot/,
  );
  await page.getByLabel("Editable report").fill("My saved draft");
  await page.getByRole("button", { name: /Save a copy ·/ }).click();
  await expect(page.getByText("Report saved locally.")).toBeVisible();
  await page.reload();
  await page.getByText("Saved reports", { exact: true }).click();
  await page.getByRole("button", { name: /My saved draft/ }).click();
  await expect(page.getByLabel("Editable report")).toHaveValue(
    "My saved draft",
  );
  await page.getByText("Choose report entries").click();
  await page.getByLabel(/My edited snapshot/).uncheck();
  await page.getByText("Daily 日结").click();
  await expect(page.getByLabel("Editable report")).toHaveValue(/No entries/);
});
test("phone note capture needs two taps outside text entry", async ({
  browser,
  baseURL,
}) => {
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 360, height: 760 },
    hasTouch: true,
  });
  await p.goto("/app");
  await p.getByRole("button", { name: "Note", exact: true }).tap();
  const dialog = p.getByRole("dialog");
  await expect(dialog.getByLabel("Title")).toBeFocused();
  await p.keyboard.insertText("Touch fixture");
  await dialog.getByText("Save note").tap();
  await expect(dialog.getByRole("status")).toHaveText("Note saved.");
  await p.close();
});
