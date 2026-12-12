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
  await expect(page.getByText("RM -12.34").first()).toBeVisible();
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
  await other.getByLabel("Backup passphrase").fill(pass);
  await other.getByLabel(/Restore encrypted backup/).setInputFiles(path);
  await expect(other.getByText("Restored", { exact: true })).toBeVisible();
  await other.goto("/app/life/calendar");
  await expect(other.getByText("SyntheticCanary900")).toBeVisible();
  await other.close();
  expect(sent.join("")).not.toContain("SyntheticCanary900");
});
