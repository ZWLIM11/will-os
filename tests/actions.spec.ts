import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("search can filter records, clear in place and launch a capture", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("will.searchRecords", "true");
    localStorage.setItem("will.privacy", "false");
  });
  await page.goto("/app");
  const open = page.getByRole("button", { name: "Search", exact: true });
  await open.click();
  const palette = page.getByRole("dialog", { name: "Search workspace" });
  const field = palette.getByRole("textbox", { name: "Search" });
  await expect(field).toBeFocused();
  await field.fill("synthetic");
  const filter = palette.getByRole("combobox", {
    name: "Record type",
    exact: true,
  });
  await filter.dispatchEvent("click");
  await filter.selectOption("journal");
  await expect(palette).toBeVisible();
  await palette.getByRole("button", { name: "Clear search" }).click();
  await expect(field).toHaveValue("");
  await expect(field).toBeFocused();
  await field.fill("Add task");
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Quick capture" });
  const title = dialog.getByLabel("Title");
  await expect(title).toBeFocused();
  await title.press("Control+Enter");
  await expect(title).toBeFocused();
  await title.fill("Synthetic capture");
  await dialog.getByText("Details", { exact: true }).click();
  await dialog.locator("textarea").first().fill("Keyboard entry");
  await page.keyboard.press("Control+Enter");
  await expect(dialog.getByRole("status")).toHaveText("Task saved.");
  await page.keyboard.press("Escape");
  await expect(page.getByText("0 of 1 complete today")).toBeVisible();
});

test("toolbar and palette fit on small screens, with visible action targets", async ({
  page,
}) => {
  await page.goto("/app");
  await expect(page.locator(".today-head")).toBeVisible();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 824 });
    const toolbar = page.locator(".shell > header");
    const boxes = await toolbar
      .locator(":scope > :is(button,a):visible")
      .evaluateAll((nodes) =>
        nodes.map((el) => el.getBoundingClientRect().height),
      );
    expect(boxes.length).toBeGreaterThan(0);
    expect(boxes.every((h) => h >= 44)).toBeTruthy();
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Search workspace" });
    await expect(dialog).toBeVisible();
    await expect(dialog).not.toHaveCSS("transition-property", /opacity/);
    await expect(
      dialog.getByRole("button", { name: "Add note" }),
    ).toBeVisible();
    for (const size of ["200%", ""]) {
      expect(
        await dialog.evaluate((d, size) => {
          document.documentElement.style.fontSize = size;
          return Math.max(
            d.scrollWidth - d.clientWidth,
            document.documentElement.scrollWidth - innerWidth,
          );
        }, size),
      ).toBeLessThanOrEqual(1);
    }
    if (width === 390 || width === 1440) {
      expect(
        (await new AxeBuilder({ page }).analyze()).violations.map((v) => [
          v.id,
          v.nodes[0].target,
        ]),
      ).toEqual([]);
    }
    await dialog.getByRole("button", { name: "Close search" }).click();
  }
});
