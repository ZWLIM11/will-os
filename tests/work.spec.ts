import { test, expect } from "@playwright/test";
test("session-only XLSX roundtrip and no transmission", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (req) => sent.push(req.url() + (req.postData() || "")));
  await page.goto("/app/work/data-studio");
  await page
    .getByLabel("Paste table")
    .fill("Name,Category\nCanary52,First\nCanary52,Second");
  await page.getByText("Preview paste").click();
  await page.getByText("Preview append").click();
  await page.getByText("Apply preview").click();
  await expect(page.getByText(/1 duplicate groups/)).toBeVisible();
  const file = page.waitForEvent("download");
  await page.getByText("Export XLSX").click();
  const path = await (await file).path();
  await page.reload();
  await expect(page.getByText(/0 shown/)).toBeVisible();
  await page.getByLabel("Import spreadsheet").setInputFiles(path);
  await page.getByText("Preview append").click();
  await page.getByText("Apply preview").click();
  await expect(page.getByLabel("Name row 1")).toHaveValue("Canary52");
  expect(sent.join("")).not.toContain("Canary52");
});
test("journal aggregation and safe local Markdown", async ({ page }) => {
  await page.goto("/app/work/journal");
  await page.getByText("Add journal entry").click();
  await page.getByLabel("Completed work").fill("Reviewed fixture");
  await page.getByText("Save record").click();
  await page.getByText("Weekly 周报").click();
  await expect(page.getByLabel("Editable report")).toHaveValue(
    /Reviewed fixture/,
  );
  await page.goto("/app/vault");
  await page.getByText("Add note").click();
  await page.getByLabel("Title").fill("学习");
  await page
    .locator("textarea")
    .fill(
      "**Hello** ![x](https://invalid.example/image) <script>alert(0)</script>",
    );
  await page.getByText("Save record").click();
  await expect(page.locator("article strong")).toHaveText("Hello");
  await page.reload();
  await expect(page.locator("article strong")).toHaveText("Hello");
  await expect(page.locator("article img,article script")).toHaveCount(0);
});
test("template validation, rule previews and undo", async ({ page }) => {
  await page.goto("/app/work/data-studio");
  await page.getByText("Columns & reusable templates").click();
  await page.getByLabel("Required").first().check();
  await page.getByText("Save template").click();
  await expect(page.getByText("Load Records")).toBeVisible();
  await page
    .getByLabel("Paste table")
    .fill("Name,Category\n,Invalid\nAlpha,Original");
  await page.getByText("Preview paste").click();
  await page.getByText("Preview append").click();
  await page.getByText("Apply preview").click();
  await expect(page.getByText("Export CSV")).toBeDisabled();
  await page.getByLabel("Name row 1").fill("Beta");
  await expect(page.getByText("Export CSV")).toBeEnabled();
  await page.getByLabel("Key contains").fill("Alpha");
  await page.getByLabel("Replacement").fill("Classified");
  await page.getByText("Preview bulk rule").click();
  await expect(page.getByLabel("Category row 2")).toHaveValue("Original");
  await page.getByText("Apply preview").click();
  await expect(page.getByLabel("Category row 2")).toHaveValue("Classified");
  await page.getByText("Undo / redo").click();
  await expect(page.getByLabel("Category row 2")).toHaveValue("Original");
});
