import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
test("photo timeline and 9:16 PNG", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || !r.url().startsWith("http://127.0.0.1:4273/"))
      sent.push(r.url());
  });
  await page.goto("/app/archive");
  const png = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 30;
    c.getContext("2d")!.fillRect(0, 0, 30, 30);
    return c.toDataURL().split(",")[1];
  });
  const file = {
    name: "fixture.png",
    mimeType: "image/png",
    buffer: Buffer.from(png, "base64"),
  };
  await page.getByLabel("Save photos").setInputFiles(file);
  await expect(page.getByText("fixture.png")).toBeVisible();
  await page.getByText("Open Creative Studio").click();
  await page.getByLabel("Choose photos").setInputFiles([file, file]);
  await page.getByLabel("Layout").selectOption("Columns");
  await page.getByText("Move 2 earlier").click();
  const ready = page.waitForEvent("download");
  await page.getByText("Export image").click();
  const bytes = await readFile(await (await ready).path());
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([
    1080, 1920,
  ]);
  await page.getByLabel("Layout").selectOption("Highlight");
  await page.getByText("Ivory").click();
  await page.getByLabel(/Crop zoom/).fill("150");
  await expect(page.locator("canvas")).toHaveAttribute("height", "1080");
  expect(sent).toEqual([]);
});
test("mock calendar consent and revocation", async ({ page }) => {
  page.on("dialog", (d) => d.accept());
  await page.goto("/app/life/calendar");
  await page.getByText(/Google Calendar/).click();
  await page.getByText("Simulate consent").click();
  await expect(page.getByText(/Sample planning/)).toBeVisible();
  await page.getByText("Revoke simulation").click();
  await expect(page.getByText(/Sample planning/)).toHaveCount(0);
});
test("opt-in app shell offline, no API cache", async ({ page, context }) => {
  await page.goto("/app/settings");
  await page.getByText("Enable offline").click();
  await expect(page.getByText(/Offline demo · Enabled/)).toBeVisible();
  await page.reload();
  await context.setOffline(true);
  await page.goto("/app/archive/creative");
  await expect(page.getByText("Story maker")).toBeVisible();
  expect(
    await page.evaluate(async () => !!(await caches.match("/api/demo"))),
  ).toBe(false);
  await context.setOffline(false);
  await page.goto("/app/settings");
  await page.getByText("Remove offline cache").click();
  await expect(page.getByText(/Offline demo · Disabled/)).toBeVisible();
});
test("mobile module widths and local render budget", async ({ page }) => {
  test.setTimeout(45000);
  await page.setViewportSize({ width: 360, height: 790 });
  for (const path of [
    "life/places",
    "life/analytics",
    "life/media",
    "life/inventory",
    "lab/codex",
    "archive",
    "archive/creative",
    "settings",
    "work/data-studio",
    "work/journal",
    "life/finance",
    "lab/developer",
    "life/calendar",
    "vault",
  ]) {
    await page.goto("/app/" + path);
    await page.locator("main section,main form").first().waitFor();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBeLessThanOrEqual(360);
    expect(await page.evaluate(() => performance.now())).toBeLessThan(6000);
  }
});
