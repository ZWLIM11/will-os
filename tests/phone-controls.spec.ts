import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 320, height: 740 },
  isMobile: true,
  hasTouch: true,
});

test("phone pickers stay readable at narrow widths and enlarged text", async ({
  page,
}) => {
  await page.goto("/app/settings");
  const zone = page.getByLabel("Time zone");
  await expect(zone).toBeVisible();
  const longOption = await zone
    .locator("option")
    .evaluateAll((options) =>
      options
        .map((option) => (option as HTMLOptionElement).value)
        .reduce(
          (longest, val) => (val.length > longest.length ? val : longest),
          "",
        ),
    );
  await zone.selectOption(longOption);
  await page.addStyleTag({ content: "html { font-size: 175% !important }" });
  await expect(zone).toHaveValue(longOption);
  await expect(zone).toHaveCSS("appearance", "none");
  expect(
    await zone.evaluate((el) => {
      const control = el.getBoundingClientRect(),
        label = el.closest("label")!.getBoundingClientRect();
      return (
        control.height >= 44 &&
        control.width <= label.width + 1 &&
        parseFloat(getComputedStyle(el).paddingInlineEnd) >= 30
      );
    }),
  ).toBe(true);
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 740 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.emulateMedia({ forcedColors: "active" });
  await expect(zone).toHaveCSS("appearance", "auto");
});

test("form actions and menu dropdown controls fit without losing the current selection", async ({
  page,
}) => {
  await page.goto("/app/life/fitness");
  const filter = page.getByRole("combobox", {
    name: "Filter by Activity",
    exact: true,
  });
  await filter.selectOption("Gym");
  await page.getByRole("button", { name: "Add session" }).tap();
  const form = page.locator("form[data-kind]");
  const save = form.getByRole("button", { name: "Save record" });
  const cancel = form.getByRole("button", { name: "Cancel" });
  await expect(save).toBeVisible();
  await expect(cancel).toBeVisible();
  expect((await save.boundingBox())!.y).toBe((await cancel.boundingBox())!.y);
  const from = page.getByLabel("From", { exact: true });
  const through = page.getByLabel("Through", { exact: true });
  expect((await from.boundingBox())!.y).toBe((await through.boundingBox())!.y);
  await page.addStyleTag({ content: "html { font-size: 175% !important }" });
  expect((await through.boundingBox())!.y).toBeGreaterThan(
    (await from.boundingBox())!.y,
  );
  expect((await cancel.boundingBox())!.y).toBeGreaterThan(
    (await save.boundingBox())!.y,
  );
  await cancel.tap();
  await expect(form).toBeHidden();
  await expect(filter).toHaveValue("Gym");

  await page.getByRole("button", { name: "Open menu" }).tap();
  const drawer = page.getByRole("dialog", { name: "Navigation" });
  const toggle = drawer.getByRole("button", {
    name: "Developer Lab subsections",
  });
  const controls = await toggle.getAttribute("aria-controls");
  expect(controls).toBeTruthy();
  await toggle.tap();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const child = drawer.getByRole("link", { name: "Codex Command Center" });
  await expect(child).toBeVisible();
  expect(await child.evaluate((el) => el.parentElement?.id)).toBe(controls);
  expect((await toggle.boundingBox())!.width).toBeGreaterThanOrEqual(44);
  expect(
    await toggle.evaluate((el) => {
      const button = el.getBoundingClientRect();
      const chevron = el.querySelector("svg")!.getBoundingClientRect();
      return Math.abs(
        button.left + button.width / 2 - (chevron.left + chevron.width / 2),
      );
    }),
  ).toBeLessThanOrEqual(1);
  expect(
    await drawer.evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
});
