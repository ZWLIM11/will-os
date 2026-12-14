import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { publicPages } from "../src/identity";
test("public static links load directly without a private SPA fallback", async ({
  page,
  request,
}) => {
  const origin = "http://127.0.0.1:4272";
  for (const [path, title] of Object.entries(publicPages)) {
    const response = await page.goto(origin + path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await expect(page).toHaveTitle("WILL OS · " + title);
  }
  for (const path of [
    "/app",
    "/app/settings",
    "/api/demo",
    "/sw.js",
    "/missing",
  ]) {
    expect((await request.get(origin + path)).status()).toBe(404);
  }
});
test("public isolation", async ({ page, request }) => {
  const pub = "http://127.0.0.1:4272";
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
    await page
      .getByRole("textbox", { name: "Search", exact: true })
      .fill("Settings");
    await page.keyboard.press("Enter");
    await expect(page.getByLabel("Theme").locator("option")).toHaveText([
      "Obsidian",
      "Ivory",
      "Silver",
      "System",
    ]);
    await page.evaluate(() => localStorage.setItem("will.theme", "Light"));
    await page.reload();
    await expect(page.getByLabel("Theme")).toHaveValue("Ivory");
    await page.getByLabel("Theme").selectOption("Obsidian");
    await page.reload();
    await expect(page.getByLabel("Theme")).toHaveValue("Obsidian");
  });
