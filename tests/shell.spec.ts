import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("public isolation", async ({ page, request }) => {
  const pub = "http://127.0.0.1:4172";
  await page.goto(pub);
  await expect(
    page.getByText("Open Me-Myself", { exact: false }),
  ).toHaveAttribute("href", "https://me-myself.limziwei2004.workers.dev/");
  for (const url of [pub + "/app", pub + "/app/settings", "/api", "/.env"])
    expect((await request.get(url)).status()).toBe(404);
  expect(
    (
      await request.get("/app", { headers: { Host: "alternate.invalid" } })
    ).status(),
  ).toBe(403);
});
for (const width of [360, 390, 768, 1024, 1440])
  test("shell " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/app");
    await expect(page.locator("h1")).toContainText("Will");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (width === 1440) {
      await page.screenshot({ path: "test-results/home.png" });
      expect(
        (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
      ).toEqual([]);
    }
    if (width < 1000) {
      await page.getByLabel("Open menu").click();
      await page.keyboard.press("Escape");
    }
    await page.keyboard.press("Control+k");
    await page.getByRole("textbox").fill("Settings");
    await page.keyboard.press("Enter");
    await page.getByLabel("Theme").selectOption("Light");
    await page.reload();
    await expect(page.getByLabel("Theme")).toHaveValue("Light");
  });
