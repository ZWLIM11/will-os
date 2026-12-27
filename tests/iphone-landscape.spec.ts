import {
  chromium,
  expect,
  test,
  type Locator,
  type Page,
} from "@playwright/test";
import { fits, setKeyboard } from "./keyboardViewport";

async function inset(page: Page, left: number, right: number, bottom = 21) {
  await page.evaluate(
    ({ left, right, bottom }) => {
      const { style } = document.documentElement;
      style.setProperty("--will-safe-left", left + "px");
      style.setProperty("--will-safe-right", right + "px");
      style.setProperty("--will-safe-bottom", bottom + "px");
    },
    { left, right, bottom },
  );
}

async function betweenEdges(target: Locator, left: number, right: number) {
  await expect
    .poll(() =>
      target.evaluate(
        (element, { left, right }) => {
          const bounds = element.getBoundingClientRect();
          return (
            bounds.left >= left - 1 && bounds.right <= innerWidth - right + 1
          );
        },
        { left, right },
      ),
    )
    .toBe(true);
}

async function scrollDialogTo(target: Locator) {
  await target.evaluate((element) => {
    const dialog = element.closest("dialog")!;
    const { top, bottom } = dialog.getBoundingClientRect();
    const field = element.getBoundingClientRect();
    dialog.scrollTop += field.top - top - (bottom - top - field.height) / 2;
  });
  await fits(target);
}

test("rotation keeps the draft and scrolls to its actions in a very short landscape viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/app");
  await page.getByRole("button", { name: "Quick capture" }).click();
  const dialog = page.getByRole("dialog", { name: "Quick capture" });
  const title = dialog.getByLabel("Title");
  await title.fill("Synthetic rotation draft");
  await page.setViewportSize({ width: 844, height: 390 });
  await inset(page, 48, 29);
  await setKeyboard(page, 160, 17);
  await fits(title);
  await expect(title).toBeFocused();
  await betweenEdges(dialog, 48, 29);

  const save = dialog.getByRole("button", { name: "Save task" });
  const cancel = dialog.getByRole("button", { name: "Cancel" });
  await scrollDialogTo(save);
  await fits(cancel);
  await betweenEdges(cancel, 48, 29);
  await cancel.click();

  const decision = page.getByRole("dialog", { name: "Close quick capture?" });
  await fits(decision.getByRole("button", { name: "Keep editing" }));
  await decision.getByRole("button", { name: "Keep editing" }).click();
  await expect(title).toHaveValue("Synthetic rotation draft");
  await expect(title).toBeFocused();

  await inset(page, 29, 48);
  await setKeyboard(page, 390);
  await betweenEdges(dialog, 29, 48);
  await page.setViewportSize({ width: 390, height: 844 });
  await inset(page, 0, 0, 34);
  await setKeyboard(page, 844);
  await expect(title).toHaveValue("Synthetic rotation draft");
  await fits(dialog);
});

function standaloneContext() {
  return chromium.launchPersistentContext("", {
    channel: process.env.WILL_BROWSER === "edge" ? "msedge" : "chrome",
    headless: true,
    args: ["--app=http://127.0.0.1:4273/app"],
    viewport: null,
    timeout: 15000,
    reducedMotion: "reduce",
  });
}

test("landscape in a standalone app window keeps search, navigation and form actions reachable", async () => {
  test.setTimeout(60000);
  const context = await standaloneContext();
  try {
    const page = context.pages()[0];
    await page.setViewportSize({ width: 640, height: 375 });
    await page.goto("http://127.0.0.1:4273/app");
    await page.evaluate(() => localStorage.setItem("will.phoneDock", "true"));
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Today", level: 1 }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => matchMedia("(display-mode: standalone)").matches,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("navigation", { name: "Phone shortcuts" }),
    ).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
    await inset(page, 40, 56);
    await page.getByRole("button", { name: "Search", exact: true }).click();
    const search = page.getByRole("dialog", { name: "Search workspace" });
    await search.getByRole("textbox").fill("fitness");
    await setKeyboard(page, 155, 13);
    const closeSearch = search.getByRole("button", { name: "Close search" });
    await fits(closeSearch);
    await betweenEdges(search, 40, 56);
    const fitness = search.getByRole("link", { name: "Fitness" });
    await fitness.evaluate((element) =>
      element.scrollIntoView({ block: "nearest" }),
    );
    await fits(fitness);
    await fitness.click();
    await expect(
      page.getByRole("heading", { name: "Fitness", level: 1 }),
    ).toBeVisible();

    await setKeyboard(page, 375);
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Navigation" });
    await setKeyboard(page, 155, 13);
    const settings = menu.getByRole("link", { name: "Settings" });
    await settings.evaluate((element) =>
      element.scrollIntoView({ block: "nearest" }),
    );
    await fits(settings);
    await fits(menu.getByRole("button", { name: "Close menu" }));
    await menu.getByRole("button", { name: "Close menu" }).click();

    await setKeyboard(page, 375);
    async function lastChoice(title: string, label: string) {
      await page.getByRole("button", { name: title, exact: true }).click();
      const picker = page.getByRole("dialog", { name: title });
      const last = picker.getByRole("button", { name: label, exact: true });
      await setKeyboard(page, 155, 13);
      await scrollDialogTo(last);
      await betweenEdges(last, 40, 56);
      expect(
        await last.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return el.contains(
            document.elementFromPoint(
              box.x + box.width / 2,
              box.y + box.height / 2,
            ),
          );
        }),
      ).toBe(true);
      await last.click();
      await expect(picker).toBeHidden();
      await setKeyboard(page, 375);
    }
    await lastChoice("Browse options for Filter by Activity", "Achievement");
    await expect(
      page.getByRole("combobox", { name: "Filter by Activity" }),
    ).toHaveValue("Achievement");
    await page.getByLabel("From", { exact: true }).fill("2028-02-01");
    await lastChoice("Browse dates for From", "29 February 2028");
    await expect(page.getByLabel("From", { exact: true })).toHaveValue(
      "2028-02-29",
    );

    await page.getByRole("button", { name: "Add session" }).click();
    const form = page.locator("form[data-kind]");
    const name = form.locator("input").first();
    await name.fill("Standalone synthetic activity");
    await lastChoice("Browse options for Activity", "Achievement");
    await expect(
      form.getByRole("combobox", { name: "Activity", exact: true }),
    ).toHaveValue("Achievement");
    await expect(name).toHaveValue("Standalone synthetic activity");
    await name.focus();
    await setKeyboard(page, 158);
    await fits(name);
    await betweenEdges(name, 40, 56);
    const cancel = form.getByRole("button", { name: "Cancel" });
    await cancel.evaluate((element) =>
      element.scrollIntoView({ block: "start" }),
    );
    await fits(cancel);
    page.once("dialog", (prompt) => prompt.accept());
    await cancel.click();
    await expect(form).toBeHidden();
    await page.setViewportSize({ width: 390, height: 844 });
    await inset(page, 0, 0, 34);
    await setKeyboard(page, 844);
    await expect(
      page.getByRole("navigation", { name: "Phone shortcuts" }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

test("standalone app keeps file selection, gallery dismissal and transfer cancellation inside landscape insets", async () => {
  test.setTimeout(60000);
  const context = await standaloneContext();
  try {
    const page = context.pages()[0];
    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto("http://127.0.0.1:4273/app/archive/gallery");
    await inset(page, 44, 44);
    expect(
      await page.evaluate(
        () => matchMedia("(display-mode: standalone)").matches,
      ),
    ).toBe(true);
    const file = page.getByLabel("Choose a file");
    await betweenEdges(file, 44, 44);
    const png = await page.evaluate(
      () => document.createElement("canvas").toDataURL().split(",")[1],
    );
    const chooser = page.waitForEvent("filechooser");
    await file.click();
    await (
      await chooser
    ).setFiles({
      name: "synthetic.png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    });
    const jump = page.getByRole("button", { name: "Go to photo actions" });
    await betweenEdges(jump, 44, 44);
    await jump.click();
    const cancel = page.getByRole("button", { name: "Cancel", exact: true });
    await fits(cancel);
    await cancel.click();
    const dialog = page.getByRole("dialog", {
      name: "Discard gallery changes?",
    });
    await betweenEdges(dialog, 44, 44);
    const keep = dialog.getByRole("button", { name: "Keep editing" });
    await expect(keep).toBeFocused();
    await setKeyboard(page, 145, 13);
    await scrollDialogTo(keep);
    await keep.click();
    await expect(page.locator(".photo-proof img")).toBeVisible();
    await setKeyboard(page, 375);
    await cancel.click();
    await page.setViewportSize({ width: 320, height: 568 });
    await inset(page, 0, 0, 34);
    await page.evaluate(
      () => (document.documentElement.style.fontSize = "150%"),
    );
    await setKeyboard(page, 255, 12);
    const detail = dialog.getByText(/unsaved photo and edits/);
    await scrollDialogTo(detail);
    await expect(dialog).toHaveAccessibleDescription(/unsaved photo and edits/);
    expect(
      await detail.evaluate(
        (el) => el.parentElement!.clientHeight >= el.clientHeight,
      ),
    ).toBe(true);
    const discard = dialog.getByRole("button", { name: "Discard changes" });
    await scrollDialogTo(discard);
    await betweenEdges(discard, 0, 0);
    await discard.click();
    await expect(file).toBeVisible();
    await expect(page.locator(".photo-proof img")).toHaveCount(0);

    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto("http://127.0.0.1:4273/app/settings#transfer");
    await inset(page, 44, 44);
    const password = page.getByLabel("Transfer passphrase");
    await password.fill(crypto.randomUUID());
    const picker = page.getByLabel("Open transfer");
    await betweenEdges(picker, 44, 44);
    await picker.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await fits(picker);
    await picker.dispatchEvent("cancel");
    await expect(password).toHaveValue("");
    await expect(page.locator("#transfer-result")).toContainText(
      "No records changed",
    );
  } finally {
    await context.close();
  }
});
