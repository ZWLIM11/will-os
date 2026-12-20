import { test, expect } from "@playwright/test";
test("companion opt-in, refusal, confirmed create, scoped read and revoke", async ({
  page,
}) => {
  await page.goto("/app/companion");
  await page.getByLabel("Enable Companion").check();
  await page.getByLabel("Local command").fill("remind me to hydrate");
  await page.getByText("Run command").click();
  await expect(page.getByRole("status")).toContainText("not allowed");
  await page.getByLabel("Create tasks with confirmation").check();
  page.once("dialog", (d) => d.dismiss());
  await page.getByText("Run command").click();
  await expect(page.getByRole("status")).toContainText("Cancelled");
  page.once("dialog", (d) => d.accept());
  await page.getByText("Run command").click();
  await expect(page.getByRole("status")).toContainText("Task saved");
  await expect(page.getByText(/Due .*hydrate/)).toHaveCount(0);
  await page.getByLabel("Read agenda").check();
  await expect(page.getByText(/Due .*hydrate/)).toBeVisible();
  await page.getByLabel("Read agenda").uncheck();
  await expect(page.getByText(/Due .*hydrate/)).toHaveCount(0);
  await page.getByLabel("Enable Companion").uncheck();
  await page.reload();
  await expect(page.getByLabel("Local command")).toHaveCount(0);
});
test("provider simulation blocks over budget and sends nothing", async ({
  page,
}) => {
  const outbound: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1:4273/") || r.postData())
      outbound.push(r.url());
  });
  await page.goto("/app/lab/ai");
  await page
    .getByLabel("Provider / method")
    .selectOption("Provider simulation");
  await page.getByLabel("Approved excerpt").fill("Example only");
  await page.getByLabel(/per 1k/).fill("1");
  await page.getByLabel(/Allow this method/).check();
  await page.getByText("Analyze excerpt").click();
  await expect(page.getByRole("status")).toContainText("Blocked");
  await page.getByLabel("Simulated USD limit").fill("10");
  await page.getByText("Analyze excerpt").click();
  await expect(page.getByRole("status")).toContainText("Example only");
  expect(outbound).toEqual([]);
});
test("selective encrypted merge and private search", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.goto("/app/vault");
  await page.getByText("Add note").click();
  await page.getByLabel("Title").fill("TestTransfer");
  await page.getByText("Save record").click();
  await expect(
    page.getByRole("heading", { name: "TestTransfer" }),
  ).toBeVisible();
  await page.goto("/app/settings");
  await expect(page.getByText("note (1)", { exact: true })).toBeVisible();
  const pass = "simulation test phrase";
  await page.getByLabel("Backup passphrase").fill(pass);
  const file = page.waitForEvent("download");
  await page.getByText("Export encrypted").click();
  const path = await (await file).path();
  const other = await browser.newPage({ baseURL });
  await other.goto("/app/settings");
  other.on("dialog", (d) => d.accept());
  await other.getByText("Merge from another device").click();
  await other.getByLabel("Transfer passphrase").fill(pass);
  await other.getByLabel("Open transfer").setInputFiles(path);
  await other.getByLabel("Merge note").check();
  await other.getByText(/deletion history uncertain/).click();
  await other.getByText(/Include all reviewed items/).click();
  await other.getByText("Confirm merge").click();
  await expect(other.getByText("Merged successfully")).toBeVisible();
  await other.getByLabel(/Include local notes/).check();
  await other.getByRole("button", { name: /^(Show|Hide) previews$/ }).click();
  await other.keyboard.press("Control+k");
  await other
    .getByRole("textbox", { name: "Search", exact: true })
    .fill("TestTransfer");
  await other.getByRole("link", { name: /TestTransfer/ }).click();
  await expect(
    other.getByRole("heading", { name: "TestTransfer" }),
  ).toBeVisible();
  await other.close();
});
