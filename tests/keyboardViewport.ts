import { expect, type Page, type Locator } from "@playwright/test";

export async function setKeyboard(
  page: Page,
  height: number,
  top = 0,
  scale = 1,
) {
  await page.evaluate(
    ({ height, top, scale }) => {
      const viewport = window.visualViewport!;
      Object.defineProperties(viewport, {
        height: { configurable: true, value: height },
        offsetTop: { configurable: true, value: top },
        scale: { configurable: true, value: scale },
      });
      viewport.dispatchEvent(new Event("resize"));
      viewport.dispatchEvent(new Event("scroll"));
    },
    { height, top, scale },
  );
  if (scale === 1 && height <= (await page.evaluate(() => innerHeight)) - 64)
    await expect(page.locator("html")).toHaveAttribute("data-keyboard", "");
  else
    await expect(page.locator("html")).not.toHaveAttribute("data-keyboard", "");
}

export async function fits(target: Locator) {
  await expect
    .poll(() =>
      target.evaluate((element) => {
        const { top, bottom } = element.getBoundingClientRect();
        const { offsetTop, height } = window.visualViewport!;
        return top >= offsetTop - 1 && bottom <= offsetTop + height + 1;
      }),
    )
    .toBe(true);
}
