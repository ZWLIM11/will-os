import { test, expect } from "@playwright/test";
test("ledger, masking and export", async ({ page }) => {
  await page.goto("/app/life/finance");
  await page.getByLabel("Privacy mode").uncheck();
  await page.getByText("Add entry").click();
  await page.getByLabel("Title").fill("Canary410");
  await page.getByLabel("Amount /").fill("12.34");
  await page.getByText("Save record").click();
  await expect(page.getByRole("heading", { name: "Canary410" })).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "RM -12.34", exact: true }),
  ).toBeVisible();
  for (const ext of ["CSV", "XLSX"]) {
    const file = page.waitForEvent("download");
    await page.getByText("Export " + ext).click();
    expect((await file).suggestedFilename()).toBe(
      "ledger." + ext.toLowerCase(),
    );
  }
  await page.getByLabel("Privacy mode").check();
  await expect(page.getByText("Canary410")).toHaveCount(0);
});
test("tasks survive encrypted transfer to a fresh profile", async ({
  page,
  browser,
  baseURL,
}) => {
  const sent: string[] = [];
  page.on("request", (r) => sent.push(r.url() + (r.postData() || "")));
  await page.goto("/app/life/calendar");
  await page.getByText("Add task").click();
  await page.getByLabel("Title").fill("SyntheticCanary900");
  await page.getByText("Save record").click();
  await page.getByText("Complete", { exact: true }).click();
  await expect(page.getByText("Reopen")).toBeVisible();
  await page.goto("/app/settings");
  const pass = "synthetic-demo-only";
  await page.getByLabel("Backup passphrase").fill(pass);
  const file = page.waitForEvent("download");
  await page.getByText("Export encrypted").click();
  const path = await (await file).path();
  const other = await browser.newPage({ baseURL });
  await other.goto("/app/settings");
  other.on("dialog", (d) => d.accept());
  await other.getByText("Merge from another device", { exact: false }).click();
  await other.getByLabel("Transfer passphrase").fill(pass);
  await other.getByLabel("Open transfer").setInputFiles(path);
  await expect(other.getByText("All categories included")).toBeVisible();
  await other.getByText(/deletion history uncertain/).click();
  await other.getByText(/Include all reviewed items/).click();
  await other.getByText("Confirm merge").click();
  await expect(other.getByText("Merged successfully")).toBeVisible();
  await other.goto("/app/life/calendar");
  await expect(other.getByText("SyntheticCanary900")).toBeVisible();
  await other.close();
  expect(sent.join("")).not.toContain("SyntheticCanary900");
});
test("fitness filters and confirmed edit or deletion", async ({ page }) => {
  await page.goto("/app/life/fitness");
  await page.getByText("Add session").click();
  await page.getByLabel("Title").fill("Training");
  await page.getByLabel("Minutes").fill("35");
  await page.getByText("Save record").click();
  await expect(
    page.getByText("1 session · 35 min", { exact: true }),
  ).toBeVisible();
  await page.getByText("Edit", { exact: true }).click();
  await page.getByLabel("Minutes").fill("45");
  await page.getByText("Save record").click();
  await expect(
    page.getByText("1 session · 45 min", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Filter by Activity", exact: true })
    .selectOption("Badminton");
  await expect(page.getByText(/0 sessions/)).toBeVisible();
  await page
    .getByRole("combobox", { name: "Filter by Activity", exact: true })
    .selectOption("Gym");
  page.once("dialog", (d) => d.dismiss());
  await page.getByText("Delete", { exact: true }).click();
  await expect(
    page.getByText("1 session · 45 min", { exact: true }),
  ).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Delete", { exact: true }).click();
  await expect(page.getByText(/0 sessions/)).toBeVisible();
});
