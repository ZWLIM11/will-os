import { test, expect } from "@playwright/test";
test.use({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 390, height: 844 },
});
test("public launcher and mobile navigation stay readable across widths", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:4272/");
  for (const width of [320, 390, 480, 660]) {
    await page.setViewportSize({ width, height: 844 });
    const cards = page.locator(".launcher .tile");
    await expect(cards).toHaveCount(8);
    expect(
      await cards.evaluateAll(
        (nodes) =>
          nodes[0].getBoundingClientRect().top ===
            nodes[1].getBoundingClientRect().top &&
          nodes.every((el) => el.scrollWidth <= el.clientWidth + 1),
      ),
    ).toBeTruthy();
    expect(
      await page
        .locator(".mast nav a")
        .evaluateAll((nodes) =>
          nodes.every(
            (el) =>
              el.getBoundingClientRect().height >= 44 &&
              el.getBoundingClientRect().width >= 44,
          ),
        ),
    ).toBeTruthy();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
  }
  await page.locator(".mast nav").getByText("Portfolio").tap();
  await expect(page.locator(".intro")).toHaveCSS(
    "animation-name",
    "phone-intro",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".intro")).toHaveCSS("animation-name", "none");
});
test("mobile drawer stays reachable, dismisses outside and navigates without a scroll jump", async ({
  page,
}) => {
  await page.goto("/app");
  const menu = page.getByRole("button", { name: "Open menu" });
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  await menu.tap();
  await expect(drawer).toBeVisible();
  await page.touchscreen.tap(5, 15);
  await expect(drawer).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.tap();
  await drawer.getByRole("link", { name: "Life", exact: true }).tap();
  await expect(drawer).toBeHidden();
  await expect(page.locator("h1")).toHaveText("Life");
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.setViewportSize({ width: 320, height: 440 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await menu.tap();
  await expect(drawer).toHaveCSS("transition-duration", "0s");
  const close = drawer.getByRole("button", { name: "Close menu" });
  await drawer.locator("nav a").last().focus();
  await expect(close).toBeInViewport();
  await expect(drawer.locator("nav a").last()).toBeInViewport();
  await close.tap();
  await expect(menu).toBeFocused();
});

test("phone menu expands only the requested subsections and keeps the parent link", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Open menu" }).tap();
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  const toggle = drawer.getByRole("button", { name: "Life subsections" });
  const finance = drawer.getByRole("link", { name: "Finance", exact: true });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(finance).toBeHidden();
  await toggle.tap();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(finance).toBeVisible();
  await finance.tap();
  await expect(drawer).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Finance", level: 1 }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).tap();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(finance).toHaveAttribute("aria-current", "page");
});
