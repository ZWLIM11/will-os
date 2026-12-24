import { expect, test } from "@playwright/test";
import { fits, setKeyboard } from "./keyboardViewport";
import { apps } from "../src/app/registry";

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  reducedMotion: "reduce",
});

test("search keeps its field, results and close control within the visible screen", async ({
  page,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Search workspace" });
  const search = dialog.getByRole("textbox", { name: "Search" });
  await search.fill("finance");
  for (const [height, top] of [
    [310, 34],
    [220, 5],
    [844, 0],
  ]) {
    await setKeyboard(page, height, top);
    await fits(dialog);
    await fits(search);
    await fits(dialog.getByRole("button", { name: "Close search" }));
    await fits(dialog.getByRole("link", { name: "Finance" }));
    await expect(search).toBeFocused();
  }
  await dialog.getByRole("button", { name: "Close search" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await setKeyboard(page, 300, 20);
  const menu = page.getByRole("dialog", { name: "Navigation" });
  await fits(menu);
  await fits(menu.getByRole("button", { name: "Close menu" }));
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^Notifications/ }).click();
  const notifications = page.getByRole("dialog", { name: "Notifications" });
  await fits(notifications);
  await fits(notifications.getByRole("button", { name: "Close" }));
  await setKeyboard(page, 340, 24, 1.3);
});

test("capture details and the discard prompt fit a short keyboard viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/app");
  await page.getByRole("button", { name: "Quick capture" }).tap();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill("Synthetic task");
  await dialog.getByText("Details", { exact: true }).tap();
  const notes = dialog.getByLabel("Additional details");
  await notes.fill("A note with\nmore than one line");
  await setKeyboard(page, 310, 22);
  await fits(notes);
  await fits(dialog.getByRole("button", { name: "Save task" }));
  await expect
    .poll(() =>
      notes.evaluate(
        (el) =>
          el.getBoundingClientRect().bottom <=
          el
            .closest("form")!
            .querySelector(".capture-actions")!
            .getBoundingClientRect().top,
      ),
    )
    .toBe(true);
  await dialog.getByRole("button", { name: "Cancel" }).tap();
  await fits(dialog.getByRole("button", { name: "Keep editing" }));
  await fits(dialog.getByRole("button", { name: "Discard unsaved entry" }));
  await dialog.getByRole("button", { name: "Discard unsaved entry" }).tap();
  await expect(dialog).toBeHidden();
});

test("inline editors keep focus and can scroll to their actions above the keyboard", async ({
  page,
}) => {
  await page.goto("/app/life/fitness");
  await page.evaluate(() => localStorage.setItem("will.phoneDock", "true"));
  await page.reload();
  await page.getByRole("button", { name: "Add session" }).click();
  const form = page.locator("form[data-kind]");
  await form.locator("input").first().fill("Synthetic workout");
  await setKeyboard(page, 275);
  await expect(
    page.getByRole("navigation", { name: "Phone shortcuts" }),
  ).toBeHidden();
  for (const field of await form.locator("input, select, textarea").all()) {
    if (!(await field.isVisible()) || !(await field.isEnabled())) continue;
    await field.focus();
    await fits(field);
  }
  const save = form.getByRole("button", { name: /save/i });
  const cancel = form.getByRole("button", { name: "Cancel" });
  await cancel.evaluate((el) =>
    window.scrollBy(0, el.getBoundingClientRect().bottom - 255),
  );
  await fits(save);
  await fits(cancel);
  await setKeyboard(page, 844);
  await expect(
    page.getByRole("navigation", { name: "Phone shortcuts" }),
  ).toBeVisible();
  await expect(form.locator("input").first()).toHaveValue("Synthetic workout");
});

test("every module can reveal focused fields in a keyboard-height viewport", async ({
  page,
}) => {
  test.setTimeout(120000);
  for (const app of apps) {
    await page.goto(app.route);
    const main = page.locator("main");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    const wizard = main
      .locator("button")
      .filter({
        hasText:
          /^(Add (entry|session|item|note|record|application|project|log|prompt|transaction|task|expense)|New (entry|record|note))$/i,
      })
      .first();
    if ((await wizard.isVisible()) && (await wizard.isEnabled()))
      await wizard.click();
    await setKeyboard(page, 300);
    const opened = page.locator("dialog[open]");
    const scope = (await opened.count()) ? opened : main;
    const fields = scope.locator(
      'input:not([type="hidden"],[type="checkbox"],[type="radio"],[type="file"],[type="color"],[type="range"]), textarea, select',
    );
    for (const field of await fields.all()) {
      if (!(await field.isVisible()) || !(await field.isEnabled())) continue;
      await field.focus();
      await test.step(
        app.id +
          " " +
          ((await field.getAttribute("name")) ||
            (await field.evaluate((element) => element.tagName))),
        async () => {
          await fits(field);
        },
      );
    }
    await expect(page.locator("html")).toHaveAttribute("data-keyboard", "");
  }
});
