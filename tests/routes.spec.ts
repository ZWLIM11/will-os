import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { apps } from "../src/app/registry";
test("every registered route renders with named controls and readable contrast", async ({
  page,
}) => {
  test.setTimeout(120000);
  const issues: string[] = [];
  page.on("pageerror", () => issues.push("runtime error"));
  for (const app of apps) {
    await page.goto(app.route);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(
      page.locator("main").getByText("Loading workspace…"),
    ).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText("Unable to load");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width);
    const violations = (await new AxeBuilder({ page }).analyze()).violations;
    for (const v of violations)
      issues.push(app.id + " " + v.id + " " + v.nodes[0].target.join(" "));
    if (app.id === "home")
      await page.screenshot({
        path: "test-results/overview.png",
        fullPage: true,
      });
  }
  expect(issues).toEqual([]);
});
