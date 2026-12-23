import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("navigation animates incoming content only and respects both motion controls", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.id === "main")
        document.documentElement.dataset.entered = location.pathname;
      return original.apply(this, args);
    };
  });
  await page.goto("/app");
  const html = page.locator("html");
  const go = async (label: string) => {
    await page
      .locator("aside")
      .getByRole("link", { name: label, exact: true })
      .click();
    await expect(page.locator("h1")).toBeFocused();
  };
  await go("Life");
  await expect(html).toHaveAttribute("data-entered", "/app/life");
  await page
    .locator(".app-directory")
    .getByRole("link", { name: "Calendar & tasks" })
    .click();
  await expect(html).toHaveAttribute("data-entered", "/app/life/calendar");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await go("Work");
  await expect(html).toHaveAttribute("data-entered", "/app/life/calendar");
  await page.evaluate(() => localStorage.setItem("will.motion", "true"));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await go("Developer Lab");
  await expect(html).not.toHaveAttribute("data-entered", /.+/);
  await page.goBack();
  await expect(page.locator("main h1")).toHaveText("Work");
});

test("directories reflow, honor hidden shortcuts and keep links accessible", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.addInitScript(() =>
    localStorage.setItem("will.hidden", "finance"),
  );
  for (const id of ["life", "work", "lab"]) {
    await page.goto("/app/" + id);
    await expect(page.locator(".app-directory .card").first()).toBeVisible();
    await expect(
      page.locator('.app-directory a[href="/app/life/finance"]'),
    ).toHaveCount(0);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 830 });
      for (const size of ["", "200%"]) {
        expect(
          await page.evaluate((size) => {
            document.documentElement.style.fontSize = size;
            return document.documentElement.scrollWidth - innerWidth;
          }, size),
          id + " " + width + " " + size,
        ).toBeLessThanOrEqual(0);
      }
      await page.evaluate(() => (document.documentElement.style.fontSize = ""));
      if (width === 390 || width === 1440)
        expect(
          (await new AxeBuilder({ page }).analyze()).violations.map(
            (v) => v.id,
          ),
        ).toEqual([]);
    }
  }
});

test("public navigation stays script-free and skips motion on request", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.name));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("http://127.0.0.1:4272/");
  await page.locator(".mast nav").getByText("Portfolio").click();
  await expect(page.locator(".intro")).toHaveCSS(
    "animation-name",
    "reveal-content",
  );
  await expect(page.locator("script")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".mast nav").getByText("Gallery").click();
  await expect(page.locator(".intro")).toHaveCSS("animation-name", "none");
  await expect(page.locator("script")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a queued close cannot erase a newly opened capture", async ({ page }) => {
  await page.goto("/app");
  const opener = page.getByRole("button", { name: "Journal", exact: true });
  const dialog = page.getByRole("dialog", { name: "Quick capture" });
  await opener.click();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.keyboard.press("Enter");
  const field = dialog.getByLabel("Completed work");
  await field.fill("New local entry");
  await dialog.dispatchEvent("close");
  await expect(field).toHaveValue("New local entry");
  await expect(field).toBeFocused();
});
