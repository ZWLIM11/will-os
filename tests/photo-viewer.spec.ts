import { chromium, expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { setKeyboard } from "./keyboardViewport";

test.use({ hasTouch: true, reducedMotion: "reduce" });
const archive = "http://127.0.0.1:4273/app/archive";
async function fixtures(page: Page) {
  const pngs = await page.evaluate(() =>
    [
      [960, 320],
      [360, 780],
      [520, 520],
    ].map(([w, h], i) => {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const context = canvas.getContext("2d")!;
      context.fillStyle = ["#346b55", "#49495d", "#724632"][i];
      context.fillRect(0, 0, w, h);
      context.strokeStyle = "#efd6a1";
      context.lineWidth = 8;
      context.strokeRect(4, 4, w - 8, h - 8);
      context.fillStyle = "#fff";
      context.font = "bold 80px system-ui";
      context.fillText(String(i + 1), w / 2 - 20, h / 2 + 30);
      return canvas.toDataURL().split(",")[1];
    }),
  );
  return pngs.map((data, i) => ({
    name: ["Test-wide.png", "Test-tall.png", "Other-square.png"][i],
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  }));
}
async function prepare(page: Page) {
  await page.goto(archive);
  await page.getByLabel("Save photos").setInputFiles(await fixtures(page));
  const triggers = page.getByRole("button", { name: /Open full screen/ });
  await expect(triggers).toHaveCount(3);
  await page.getByLabel("Find by title or tag").fill("Test-");
  await expect(triggers).toHaveCount(2);
  return triggers;
}

async function controls(
  page: Page,
  left: number,
  right: number,
  bottom: number,
  top = 0,
) {
  await page.evaluate(
    ({ left, right, bottom, top }) => {
      for (const [k, v] of Object.entries({ left, right, bottom, top }))
        document.documentElement.style.setProperty(
          "--will-safe-" + k,
          v + "px",
        );
    },
    { left, right, bottom, top },
  );
  const dialog = page.getByRole("dialog", { name: "Photo preview" });
  await expect(dialog).toBeVisible();
  await expect
    .poll(() =>
      dialog.evaluate(
        (el, { left, right, bottom, top }) => {
          const stage = el
            .querySelector(".viewer-stage")!
            .getBoundingClientRect();
          const r = el.getBoundingClientRect();
          const v = visualViewport!;
          const buttons = [...el.querySelectorAll("button")];
          return (
            el.scrollWidth <= el.clientWidth + 1 &&
            el.scrollHeight <= el.clientHeight + 1 &&
            r.top >= v.offsetTop - 1 &&
            r.bottom <= v.offsetTop + v.height + 1 &&
            stage.width > 0 &&
            stage.height > 0 &&
            stage.left >= left - 1 &&
            stage.right <= innerWidth - right + 1 &&
            stage.bottom <= innerHeight - bottom + 1 &&
            buttons.every((button) => {
              const box = button.getBoundingClientRect();
              return (
                box.width >= 44 &&
                box.height >= 44 &&
                box.left >= left - 1 &&
                box.right <= innerWidth - right + 1 &&
                box.top >= top - 1 &&
                box.bottom <= stage.top + 1 &&
                button.contains(
                  document.elementFromPoint(
                    box.x + box.width / 2,
                    box.y + box.height / 2,
                  ),
                )
              );
            })
          );
        },
        { left, right, bottom, top },
      ),
    )
    .toBe(true);
}
async function touch(page: Page) {
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 5,
  });
  return async (...frames: number[][]) => {
    for (const [i, frame] of frames.entries()) {
      await client.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: frame.map((x, id) => ({ x, y: 174, id })),
      });
    }
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  };
}
test("landscape pinch and pan stay inside a photo, swipes follow filters and Close restores focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const triggers = await prepare(page);
  const names = await triggers.evaluateAll((nodes) =>
    nodes.map((el) => el.getAttribute("aria-label")!.split(" · ")[1]),
  );
  const drag = await touch(page);
  await triggers.first().tap();
  const dialog = page.getByRole("dialog", { name: "Photo preview" });
  const zoom = dialog.getByRole("button", { name: "Zoom in" });
  const close = dialog.getByRole("button", { name: "Close photo preview" });
  await expect(zoom).toBeEnabled();
  await expect(close).toBeFocused();
  await controls(page, 48, 30, 21);
  await expect(dialog.getByRole("img")).toHaveAttribute("alt", names[0]);
  const audit = await new AxeBuilder({ page })
    .include(".photo-viewer")
    .analyze();
  expect(audit.violations.map((v) => v.id)).toEqual([]);
  await drag([365, 475], [300, 540], [245, 595]);
  await expect(dialog.locator(".viewer-stage")).toHaveAttribute(
    "data-zoomed",
    "true",
  );
  const before = await dialog.locator("img").getAttribute("style");
  await drag([510], [370], [240]);
  await expect(dialog.getByRole("img")).toHaveAttribute("alt", names[0]);
  // The test may start on a portrait photo. Pan along its long axis too.
  await page.mouse.move(365, 235);
  await page.mouse.down();
  await page.mouse.move(365, 85);
  await page.mouse.up();
  expect(await dialog.locator("img").getAttribute("style")).not.toBe(before);
  await controls(page, 48, 30, 21);
  await dialog.getByRole("button", { name: /Fit photo/ }).tap();
  await drag([600], [430], [220]);
  await expect(dialog.getByRole("img")).toHaveAttribute("alt", names[1]);
  await expect(
    dialog.getByRole("button", { name: "Next photo" }),
  ).toBeDisabled();
  await drag([230], [440], [550]);
  await expect(dialog.getByRole("img")).toHaveAttribute("alt", names[0]);
  await expect(zoom).toBeEnabled();
  await page.touchscreen.tap(400, 180);
  await page.touchscreen.tap(400, 180);
  await expect(dialog.getByRole("button", { name: /250%/ })).toBeVisible();
  for (let i = 0; i < 3; i++) await zoom.tap();
  await expect(zoom).toBeDisabled();
  await expect(dialog.getByRole("button", { name: /400%/ })).toBeVisible();
  await controls(page, 48, 30, 21);
  await close.tap();
  await expect(dialog).toBeHidden();
  await expect(triggers.first()).toBeFocused();
  await expect(page.getByLabel("Find by title or tag")).toHaveValue("Test-");
});
test("standalone preview fits rotated and short screens and stays operable by keyboard", async () => {
  test.setTimeout(60000);
  const context = await chromium.launchPersistentContext("", {
    channel: process.env.WILL_BROWSER === "edge" ? "msedge" : "chrome",
    headless: true,
    args: ["--app=" + archive],
    viewport: null,
    reducedMotion: "reduce",
  });
  try {
    const page = context.pages()[0];
    await page.setViewportSize({ width: 667, height: 375 });
    const triggers = await prepare(page);
    expect(
      await page.evaluate(
        () => matchMedia("(display-mode: standalone)").matches,
      ),
    ).toBe(true);
    const drag = await touch(page);
    await triggers.first().click();
    const dialog = page.getByRole("dialog", { name: "Photo preview" });
    await controls(page, 44, 44, 21);
    await drag([460], [330], [170]);
    await expect(
      dialog.getByRole("button", { name: "Next photo" }),
    ).toBeDisabled();
    await expect(dialog.getByRole("button", { name: "Zoom in" })).toBeEnabled();
    await page.keyboard.press("+");
    await expect(dialog.getByRole("button", { name: /150%/ })).toBeVisible();
    await page.setViewportSize({ width: 320, height: 568 });
    await controls(page, 0, 0, 34, 47);
    await expect(dialog.getByRole("button", { name: /100%/ })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(
      dialog.getByRole("button", { name: "Previous photo" }),
    ).toBeDisabled();
    await page.setViewportSize({ width: 844, height: 390 });
    await setKeyboard(page, 152, 16);
    await controls(page, 32, 52, 21);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  } finally {
    await context.close();
  }
});
test("local Gallery preview and batch browsing leave unsaved changes and selections intact", async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await page.goto(archive + "/gallery");
  const photos = await fixtures(page);
  await page.getByLabel("Choose a file").setInputFiles(photos[0]);
  await page.getByLabel("Title", { exact: true }).fill("Unsaved");
  await page.locator(".photo-proof button").tap();
  const dialog = page.getByRole("dialog", { name: "Photo preview" });
  await controls(page, 0, 0, 0);
  await expect(dialog.getByRole("button", { name: "Next photo" })).toHaveCount(
    0,
  );
  await dialog.getByRole("button", { name: "Zoom in" }).tap();
  await dialog.getByRole("button", { name: /Close photo/ }).tap();
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(
    "Unsaved",
  );
  await page.getByRole("button", { name: "Cancel", exact: true }).tap();
  await page.getByRole("button", { name: "Discard changes" }).tap();
  await page.getByText("Prepare a batch or publish drafts").tap();
  await page.getByLabel("Add files to batch").setInputFiles(photos);
  await expect(page.getByText(/Review the prepared copies/)).toBeVisible({
    timeout: 15000,
  });
  await page.getByLabel("Include draft 2").uncheck();
  await page
    .getByRole("button", { name: "Open full screen · Photo 1", exact: true })
    .tap();
  await dialog.getByRole("button", { name: "Next photo" }).tap();
  await expect(dialog.getByRole("img")).toHaveAttribute("alt", "Photo 2");
  await dialog.getByRole("button", { name: /Close photo/ }).tap();
  await expect(page.getByLabel("Include draft 2")).not.toBeChecked();
});
