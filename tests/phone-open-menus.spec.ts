import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator } from "@playwright/test";
import { setKeyboard } from "./keyboardViewport";

test.use({
  viewport: { width: 320, height: 740 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});

async function tapTargetFits(target: Locator) {
  await target.evaluate((item) =>
    item.scrollIntoView({ block: "center", inline: "nearest" }),
  );
  await expect
    .poll(() =>
      target.evaluate((item) => {
        const rect = item.getBoundingClientRect();
        const viewport = window.visualViewport!;
        const menu = item.closest("[data-menu-scroll]");
        const bounded =
          menu && getComputedStyle(menu).overflowY === "auto"
            ? menu
            : item.closest("dialog")!;
        const bounds = bounded.getBoundingClientRect();
        const hit = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return (
          rect.top >= Math.max(bounds.top, viewport.offsetTop) - 1 &&
          rect.bottom <=
            Math.min(bounds.bottom, viewport.offsetTop + viewport.height) + 1 &&
          !!hit &&
          item.contains(hit)
        );
      }),
    )
    .toBe(true);
}

test("every expanded navigation option can be reached and tapped on a narrow phone", async ({
  page,
}) => {
  await page.goto("/app");
  await page.addStyleTag({ content: "html { font-size: 175% !important }" });
  await page.getByRole("button", { name: "Open menu" }).tap();
  const menu = page.getByRole("dialog", { name: "Navigation" });
  const nav = menu.getByRole("navigation", { name: "Workspace" });
  const toggles = nav.getByRole("button", { name: /subsections$/ });
  for (const toggle of await toggles.all()) {
    await tapTargetFits(toggle);
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
  const links = nav.getByRole("link");
  expect(await links.count()).toBeGreaterThan(25);
  for (const link of await links.all()) await tapTargetFits(link);
  const settings = nav.getByRole("link", { name: "Settings", exact: true });
  await settings.tap();
  await expect(menu).toBeHidden();
  await expect(
    page.getByRole("heading", { level: 1, name: "Settings" }),
  ).toBeVisible();
});

test("Search can scroll to and open its last app in a very short landscape viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto("/app");
  await page.getByRole("button", { name: "Search", exact: true }).tap();
  const search = page.getByRole("dialog", { name: "Search workspace" });
  await setKeyboard(page, 127, 15);
  await expect(page.locator("html")).toHaveAttribute("data-menu-short", "");
  const settings = search.getByRole("link", { name: "Settings", exact: true });
  await tapTargetFits(settings);
  await settings.tap();
  await expect(search).toBeHidden();
  await expect(
    page.getByRole("heading", { level: 1, name: "Settings" }),
  ).toBeVisible();
});

test("the long time zone list scrolls, filters and selects under a keyboard", async ({
  page,
}) => {
  await page.goto("/app/settings");
  await page.addStyleTag({ content: "html { font-size: 175% !important }" });
  const browse = page.getByRole("button", { name: "Browse time zones" });
  await browse.tap();
  const dialog = page.getByRole("dialog", { name: "Browse time zones" });
  const utc = dialog.getByRole("button", { name: "UTC", exact: true });
  expect(await dialog.getByRole("listitem").count()).toBeGreaterThan(200);
  expect(
    (
      await new AxeBuilder({ page }).include(".option-dialog").analyze()
    ).violations.map((item) => item.id),
  ).toEqual([]);
  await tapTargetFits(utc);
  await utc.tap();
  await expect(
    page.getByRole("combobox", { name: "Time zone", exact: true }),
  ).toHaveValue("UTC");
  await expect(browse).toBeFocused();
  await browse.tap();
  expect(await utc.getAttribute("aria-pressed")).toBe("true");
  const query = dialog.getByLabel("Search time zones");
  await query.fill("Buenos Aires");
  await setKeyboard(page, 177, 12);
  const result = dialog.getByRole("button", { name: /Buenos Aires$/ });
  const selected = await result.innerText();
  await tapTargetFits(result);
  await result.tap();
  await expect(
    page.getByRole("combobox", { name: "Time zone", exact: true }),
  ).toHaveValue(selected.replaceAll(" ", "_"));
  await expect(dialog).toBeHidden();
});

test("Quick Capture keeps its draft when a nested date picker closes or selects the last day", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Quick capture" }).tap();
  const capture = page.getByRole("dialog", { name: "Quick capture" });
  await capture
    .getByLabel("Title", { exact: true })
    .fill("Synthetic date draft");
  const native = capture.getByLabel("Due date", { exact: true });
  await native.fill("2028-02-05");
  const browse = capture.getByRole("button", {
    name: "Browse dates for Due date",
  });
  await browse.tap();
  const picker = page.getByRole("dialog", {
    name: "Browse dates for Due date",
  });
  await expect(picker).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(picker).toBeHidden();
  await expect(browse).toBeFocused();
  await expect(native).toHaveValue("2028-02-05");
  await browse.tap();
  await picker.getByRole("button", { name: "Next month" }).tap();
  await page.setViewportSize({ width: 640, height: 375 });
  await setKeyboard(page, 155, 10);
  const last = picker.getByRole("button", {
    name: "31 March 2028",
    exact: true,
  });
  await tapTargetFits(last);
  await last.tap();
  await expect(capture).toBeVisible();
  await expect(native).toHaveValue("2028-03-31");
  await expect(capture.getByLabel("Title", { exact: true })).toHaveValue(
    "Synthetic date draft",
  );
});

test("Search keeps its results open when applying the last record-type filter", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("will.searchRecords", "true");
    localStorage.setItem("will.privacy", "false");
  });
  await page.goto("/app");
  await page.getByRole("button", { name: "Search", exact: true }).tap();
  const search = page.getByRole("dialog", { name: "Search workspace" });
  await search.getByRole("textbox").fill("synthetic");
  await search
    .getByRole("button", { name: "Browse options for Record type" })
    .tap();
  const picker = page.getByRole("dialog", {
    name: "Browse options for Record type",
  });
  await setKeyboard(page, 146, 10);
  const last = picker.getByRole("button", { name: "project", exact: true });
  await tapTargetFits(last);
  await last.tap();
  await expect(picker).toBeHidden();
  await expect(
    search.getByRole("combobox", { name: "Record type" }),
  ).toHaveValue("project");
  await expect(search.getByRole("textbox")).toHaveValue("synthetic");
});
