import { test, expect } from "@playwright/test";
import { apps } from "../src/app/registry";

test("workspace routes fit phone, tablet and laptop layouts", async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.name));
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const app of apps) {
    await page.goto(app.route);
    const main = page.locator("main");
    await expect(main.locator("h1")).toBeVisible();
    await expect(main.getByText("Loading workspace…")).toHaveCount(0);
    if (app.id !== "home") {
      await expect(main.locator("h1")).toHaveText(app.label);
      await expect(main.locator(".module-path a")).toHaveAttribute(
        "href",
        apps.find((a) => a.id === app.group)?.route ?? "/app",
      );
    }
    for (const width of [320, 390, 768, 1366]) {
      await page.setViewportSize({ width, height: 844 });
      const offset = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      expect.soft(offset, app.id + " " + width).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize({ width: 320, height: 844 });
    const expandedOverflow = await main.evaluate((element) => {
      element.querySelectorAll("details").forEach((details) => {
        details.open = true;
      });
      return document.documentElement.scrollWidth - innerWidth;
    });
    expect
      .soft(expandedOverflow, app.id + " with panels expanded")
      .toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});
test.describe("inner controls", () => {
  test.use({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  test("record filters clear together without changing an open draft", async ({
    page,
  }) => {
    await page.goto("/app/life/fitness");
    await page.getByRole("button", { name: "Add session" }).tap();
    const title = page.locator("form[data-kind] input").first();
    await title.fill("Synthetic entry");
    const filters = page.locator(".record-filters");
    await filters.getByLabel("Search records").fill("synthetic");
    await filters
      .getByRole("combobox", { name: "Filter by Activity", exact: true })
      .selectOption("Gym");
    await filters.getByLabel("From", { exact: true }).fill("2026-01-03");
    await filters.getByLabel("Through", { exact: true }).fill("2026-01-02");
    await expect(filters.getByRole("status")).toContainText(
      "Choose an end date",
    );
    await filters.getByRole("button", { name: "Clear filters" }).tap();
    await expect(filters.getByLabel("Search records")).toBeFocused();
    for (const field of await filters.locator("input,select").all())
      await expect(field).toHaveValue("");
    await expect(title).toHaveValue("Synthetic entry");
  });
  test("phone directories use a divided list with comfortable touch targets", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/app/life");
    const finance = page
      .locator("ul.app-directory")
      .getByRole("link", { name: /Finance/ });
    await expect(finance).toHaveCSS("border-inline-start-width", "0px");
    expect((await finance.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await finance.tap();
    await expect(
      page.getByRole("heading", { name: "Finance", level: 1 }),
    ).toBeVisible();
  });
  test("settings jumps and return to top work without changing route", async ({
    page,
  }) => {
    await page.goto("/app/settings");
    const jump = page.getByRole("group", { name: "Jump to settings section" });
    await expect(page.locator(".device-guide")).toBeHidden();
    await page.getByText("Release notes", { exact: true }).tap();
    await expect(
      page.getByRole("link", { name: /Full changelog on GitHub/ }),
    ).toBeVisible();
    await expect(page.locator("details[open] pre")).toHaveCount(0);
    for (const [name, target] of [
      ["Layout", "layout-title"],
      ["Privacy", "sessions"],
      ["Lost device", "devices"],
      ["Recovery", "recovery"],
    ]) {
      await jump.getByRole("button", { name }).tap();
      await expect(page.locator("#" + target)).toBeFocused();
      await expect(page.locator("#" + target)).toBeInViewport();
      if (target === "devices")
        await expect(page.locator(".device-guide")).toBeVisible();
      await page.locator(".to-top").tap();
      await expect(page.locator("main h1")).toBeFocused();
      expect(await page.evaluate(() => scrollY)).toBe(0);
    }
    await page.locator(".module-path a").tap();
    await expect(page.locator(".today-head")).toBeVisible();
  });
});
