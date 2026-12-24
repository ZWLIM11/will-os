import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("iPhone install is script-free and opens the protected entry point", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("http://127.0.0.1:4272/install");
  await expect(page.locator("script")).toHaveCount(0);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
    "href",
    "/assets/will-180.png",
  );
  const manifest = await page.evaluate(async () => {
    const link = document.querySelector<HTMLLinkElement>(
      'link[rel="manifest"]',
    )!;
    return (await fetch(link.href)).json();
  });
  expect(manifest).toMatchObject({
    name: "WILL OS",
    display: "standalone",
    start_url: "/app",
    scope: "/",
    id: "/app",
  });
  await expect(
    page.getByRole("link", { name: "Open WILL OS" }),
  ).toHaveAttribute("href", manifest.start_url);
  expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual([
    "/assets/will-192.png",
    "/assets/will-512.png",
  ]);
  for (const size of [180, 192, 512]) {
    expect(
      await page.evaluate(async (n) => {
        const img = new Image();
        img.src = "/assets/will-" + n + ".png";
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      }, size),
    ).toEqual([size, size]);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
  ).toEqual([]);
});
