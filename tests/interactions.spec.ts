import { test, expect, type Locator } from "@playwright/test";

const homepage = "http://127.0.0.1:4272/";
const transform = (el: Locator) =>
  el.evaluate((node) => getComputedStyle(node).transform);

test("pointer feedback distinguishes every public destination and private capture", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(homepage);
  const tiles = page.locator(".launcher .tile");
  expect(
    new Set(
      await tiles.evaluateAll((nodes) =>
        nodes.map((n) => n.getAttribute("data-art")),
      ),
    ).size,
  ).toBe(8);
  await expect(page.locator("script")).toHaveCount(0);
  const first = tiles.first();
  const second = tiles.nth(1);
  const resting = await second.boundingBox();
  await first.hover();
  await expect.poll(() => transform(first)).not.toBe("none");
  await expect.poll(() => transform(first.locator(".etch"))).not.toBe("none");
  expect(await second.boundingBox()).toEqual(resting);
  await page.mouse.move(0, 0);
  await expect(first).toHaveCSS("transform", "none");
  await page.goto("/app");
  const task = page.getByRole("button", { name: "Task", exact: true });
  await task.hover();
  await expect.poll(() => transform(task)).not.toBe("none");
  await page.mouse.move(0, 0);
  await page.locator(".today-profile").focus();
  await page.keyboard.press("Tab");
  await expect(task).toBeFocused();
  await expect(task).toHaveCSS("outline-style", "solid");
  await page.evaluate(() => localStorage.setItem("will.motion", "true"));
  await page.reload();
  await task.hover();
  await expect(task).toHaveCSS("transform", "none");
  await expect(task).toHaveCSS("transition-duration", "0s");
});

test("reduced motion keeps hover contrast without movement", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [url, selector] of [
    [homepage, ".tile"],
    ["/app", ".capture-list button"],
  ]) {
    await page.goto(url);
    const target = page.locator(selector).first();
    const control = url === homepage ? target.locator(".tile-action") : target;
    const before = await control.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    await target.hover();
    await expect(control).not.toHaveCSS("background-color", before);
    await expect(target).toHaveCSS("transform", "none");
    await expect(target).toHaveCSS("transition-duration", "0s");
    if (url === homepage)
      await expect(target.locator(".etch")).toHaveCSS("transform", "none");
  }
});

test.describe("touch", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  test("quick capture returns to a resting button on a phone", async ({
    page,
  }) => {
    await page.goto("/app");
    const task = page.getByRole("button", { name: "Task", exact: true });
    const before = await task.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    await task.tap();
    await expect(
      page.getByRole("dialog", { name: "Quick capture" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(task).toBeFocused();
    await expect(task).toHaveCSS("transform", "none");
    await expect(task).toHaveCSS("background-color", before);
    await page.goto(homepage);
    await page.locator(".launcher .tile").first().tap();
    await expect(page).not.toHaveURL(homepage);
  });
});

test("Today keeps shortcuts aligned on tablets and clear of the date on narrow screens", async ({
  page,
}) => {
  await page.goto("/app");
  await page.locator(".today-profile").selectOption({ label: "Professional" });
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const bounds = await page.locator(".today-head").evaluate((head) => {
      const title = head.querySelector(".day-title")!.getBoundingClientRect();
      const actions = head
        .querySelector(".capture-list")!
        .getBoundingClientRect();
      return {
        below: actions.top >= title.bottom,
        beside: actions.left >= title.right && actions.top < title.bottom,
      };
    });
    expect(
      width >= 1024
        ? bounds.beside
        : width <= 390
          ? bounds.below
          : bounds.below || bounds.beside,
      String(width),
    ).toBe(true);
  }
});
