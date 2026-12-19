import { test, expect } from "@playwright/test";
test("only reopening the latest complete download clears verification across tabs", async ({
  page,
  context,
}) => {
  test.setTimeout(60000);
  const overview = await context.newPage();
  await overview.goto("/app");
  await page.goto("/app");
  await page.getByRole("button", { name: "Note", exact: true }).click();
  await page.getByRole("dialog").getByLabel("Title").fill("Backup check");
  await page.getByText("Save note", { exact: true }).click();
  await page.getByText("Note saved.").waitFor();
  await page.keyboard.press("Escape");
  await page.goto("/app/settings");
  await page.getByText("note (1)", { exact: true }).waitFor();
  const pass = "disposable fixture only";
  async function save() {
    await page.getByLabel("Backup passphrase").fill(pass);
    const event = page.waitForEvent("download");
    await page.getByText("Export encrypted backup").click();
    return (await event).path();
  }
  const previous = await save(),
    current = await save();
  await page.getByLabel("finance (0)", { exact: true }).uncheck();
  const partial = await save();
  const prompt = overview.getByText("Check exported file");
  await expect(prompt).toBeVisible();
  await page.getByText("Merge from another device").click();
  async function inspect(path: string, password = pass) {
    await page.getByLabel("Transfer passphrase").fill(password);
    await page.getByLabel("Open transfer").setInputFiles(path);
  }
  await inspect(current, "wrong test phrase");
  await expect(page.getByText(/Cannot verify this file/)).toBeVisible();
  for (const file of [partial, previous]) {
    await inspect(file);
    await page.getByText("Discard transfer").click();
    await expect(prompt).toBeVisible();
  }
  await inspect(current);
  await expect(
    page.getByText("File checked · records matched", { exact: true }),
  ).toBeVisible();
  await expect(prompt).toHaveCount(0);
  await overview.getByRole("button", { name: "Note", exact: true }).click();
  await overview
    .getByRole("dialog")
    .getByLabel("Title")
    .fill("Additional note");
  await overview.getByText("Save note", { exact: true }).click();
  await expect(page.getByText(/Local records differ/)).toBeVisible();
});
test("Overview and notifications agree for each schedule and dismissal", async ({
  page,
}) => {
  await page.goto("/app");
  for (const [days, age] of [
    [7, 8],
    [60, 35],
    [14, 14],
    [30, 29],
  ]) {
    await page.evaluate(
      async ([days, age]) => {
        const id = "a".repeat(64);
        localStorage.setItem("will.backupDays", String(days));
        localStorage.setItem(
          "will.fullEvidence",
          JSON.stringify({
            id,
            created: new Date(Date.now() - age * 86400000).toISOString(),
            records: 0,
            signature: Array.from(
              new Uint8Array(
                await crypto.subtle.digest(
                  "SHA-256",
                  new TextEncoder().encode("[]"),
                ),
              ),
              (v) => v.toString(16).padStart(2, "0"),
            ).join(""),
          }),
        );
        localStorage.setItem(
          "will.matchedFull",
          JSON.stringify({ id, at: new Date().toISOString() }),
        );
      },
      [days, age],
    );
    await page.reload();
    await page.getByRole("heading", { level: 1, name: "Today" }).waitFor();
    const due = age >= days ? 1 : 0;
    const region = page.getByRole("region", { name: "Recovery status" });
    await expect(
      region.getByText("Current contents unconfirmed"),
    ).toBeVisible();
    await expect(region.getByText(/Backup reminder due/)).toHaveCount(due);
    await page.getByRole("button", { name: /Notifications/ }).click();
    const dialog = page.getByRole("dialog", { name: "Notifications" });
    await expect(dialog.getByText(/Current contents unconfirmed/)).toHaveCount(
      due,
    );
    if (due) await dialog.getByText("Dismiss", { exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(
      region.getByText("Current contents unconfirmed"),
    ).toBeVisible();
    await page.getByRole("button", { name: /Notifications/ }).click();
    await expect(dialog.getByText(/Current contents unconfirmed/)).toHaveCount(
      0,
    );
    await page.keyboard.press("Escape");
  }
});
