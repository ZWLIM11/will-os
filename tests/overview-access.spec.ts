import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { themes } from "../design/v1.mjs";

test.use({ reducedMotion: "reduce" });

test("capture shortcuts and recovery links work entirely by keyboard", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByText("This browser has no local records").waitFor();
  for (const name of ["Task", "Expense", "Note", "Journal"]) {
    const opener = page.getByRole("button", { name, exact: true });
    await opener.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Quick capture" });
    await expect(
      dialog.getByLabel(
        name === "Expense"
          ? "Amount (MYR)"
          : name === "Journal"
            ? "Completed work"
            : "Title",
      ),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
    await expect(dialog).toHaveCount(0);
  }
  const recovery = page.getByRole("region", { name: "Recovery status" });
  await recovery
    .getByRole("link", { name: "Import an encrypted backup" })
    .focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#transfer")).toBeFocused();
  await expect(page.getByLabel("Transfer passphrase")).toBeVisible();
  await page.goBack();
  await recovery.getByRole("link", { name: "Recovery details" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#recovery")).toBeFocused();
});

for (const theme of themes)
  test(
    "Overview and Recovery reflow and accessibility · " + theme,
    async ({ page }) => {
      test.setTimeout(60000);
      await page.addInitScript(
        (t) => localStorage.setItem("will.theme", t),
        theme,
      );
      for (const url of ["/app", "/app/settings#recovery"]) {
        await page.goto(url);
        await page
          .getByText("This browser has no local records", { exact: true })
          .waitFor();
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        for (const width of [320, 390, 768, 960, 1024, 1440]) {
          await page.setViewportSize({
            width,
            height: width === 768 ? 390 : 844,
          });
          for (const size of ["", "200%"]) {
            const overflow = await page.evaluate(async (size) => {
              document.documentElement.style.fontSize = size;
              await new Promise(requestAnimationFrame);
              return document.documentElement.scrollWidth - innerWidth;
            }, size);
            expect(
              overflow,
              [theme, url, width, size || "default"].join(" "),
            ).toBeLessThanOrEqual(0);
          }
          await page.evaluate(
            () => (document.documentElement.style.fontSize = ""),
          );
          if (width === 390 || width === 1440) {
            const { violations } = await new AxeBuilder({ page }).analyze();
            expect(
              violations.map((v) => [v.id, v.nodes[0].target]),
              url + " " + width,
            ).toEqual([]);
          }
        }
      }
    },
  );
