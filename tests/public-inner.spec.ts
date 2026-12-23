import { test, expect } from "@playwright/test";
test.use({
  isMobile: true,
  hasTouch: true,
  viewport: { width: 390, height: 844 },
});
test("static directories and gallery previews work on a phone", async ({
  page,
}) => {
  for (const path of ["me-myself", "portfolio", "playground", "gallery"]) {
    await page.goto("http://127.0.0.1:4272/" + path);
    const cards = page.locator(".hub main > .tiles .tile");
    await expect(cards).toHaveCount(3);
    await expect(page.locator("script")).toHaveCount(0);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        path,
      ).toBeLessThanOrEqual(1);
      expect(
        await cards.evaluateAll((links) =>
          links.every((a) => a.scrollWidth <= a.clientWidth + 1),
        ),
      ).toBeTruthy();
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const open = page.getByRole("button", { name: /Moonrise/ });
  await open.tap();
  const preview = page.getByRole("dialog", { name: "Moonrise" });
  await expect(preview).toBeVisible();
  await expect(preview).toHaveCSS("transition-duration", "0s");
  await preview.getByRole("button", { name: "Close print" }).tap();
  await expect(preview).toBeHidden();
});
