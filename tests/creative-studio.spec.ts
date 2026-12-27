import {
  chromium,
  test,
  expect,
  type Page,
  type Locator,
} from "@playwright/test";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { gestures } from "./photoTouch";
import { setKeyboard } from "./keyboardViewport";

const url = "http://127.0.0.1:4273/app/archive/creative";
test.use({
  hasTouch: true,
  reducedMotion: "reduce",
  viewport: { width: 844, height: 390 },
});

async function openStudio(page: Page, count: number) {
  await page.goto(url);
  const data = await page.evaluate(() => {
    const c = document.createElement("canvas"),
      g = c.getContext("2d")!;
    c.width = 900;
    c.height = 600;
    const fill = g.createLinearGradient(0, 0, c.width, 0);
    fill.addColorStop(0, "#bf321a");
    fill.addColorStop(1, "#208389");
    g.fillStyle = fill;
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "white";
    g.fillRect(410, 180, 80, 180);
    return c.toDataURL().split(",")[1];
  });
  const file = {
    name: "test.png",
    mimeType: "image/png",
    buffer: Buffer.from(data, "base64"),
  };
  const chooser = page.waitForEvent("filechooser");
  await page.getByLabel("Choose photos").click();
  await (await chooser).setFiles(Array.from({ length: count }, () => file));
  const editor = page.getByRole("dialog", { name: "Story editor" });
  await expect(editor).toBeVisible();
  await expect(
    editor.getByRole("button", { name: "Export image" }),
  ).toBeEnabled();
  return editor;
}

async function geometry(
  editor: Locator,
  left: number,
  right: number,
  bottom = 21,
  top = 0,
) {
  await editor.evaluate(
    (_, values) => {
      for (const [side, value] of Object.entries(values))
        document.documentElement.style.setProperty(
          "--will-safe-" + side,
          value + "px",
        );
    },
    { left, right, bottom, top },
  );
  await expect
    .poll(() =>
      editor.evaluate(
        (dialog, { left, right, top, bottom }) => {
          const viewport = visualViewport!,
            end = Math.min(
              innerHeight - bottom,
              viewport.offsetTop + viewport.height,
            );
          const tools = dialog.querySelector(".studio-tools")!,
            canvas = dialog.querySelector("canvas")!,
            r = canvas.getBoundingClientRect();
          const buttons = [
            ...dialog.querySelectorAll(".studio-bar :is(button,a)"),
          ];
          return (
            tools.scrollWidth <= tools.clientWidth + 1 &&
            dialog.scrollWidth <= dialog.clientWidth + 1 &&
            dialog.scrollHeight <= dialog.clientHeight + 1 &&
            r.width > 0 &&
            r.height > 0 &&
            Math.abs((r.width * canvas.height) / canvas.width - r.height) <
              1.1 &&
            r.left >= left - 1 &&
            r.right <= innerWidth - right + 1 &&
            r.bottom <= end + 1 &&
            buttons.every((el) => {
              const b = el.getBoundingClientRect();
              return (
                b.width >= 44 &&
                b.height >= 44 &&
                b.left >= left - 1 &&
                b.right <= innerWidth - right + 1 &&
                b.top >= Math.max(top, viewport.offsetTop) - 1 &&
                b.bottom <= r.top + 1 &&
                el.contains(
                  document.elementFromPoint(
                    b.left + b.width / 2,
                    b.top + b.height / 2,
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

async function reach(control: Locator) {
  // Allow pending focus and rotation alignment to finish before scrolling.
  await control.evaluate(async (el) => {
    await new Promise(requestAnimationFrame);
    el.scrollIntoView({ block: "center", behavior: "instant" });
    await new Promise(requestAnimationFrame);
  });
  await expect
    .poll(() =>
      control.evaluate((el) => {
        const b = el.getBoundingClientRect(),
          box = el.closest(".studio-tools")!.getBoundingClientRect();
        return (
          b.top >= box.top - 1 &&
          b.bottom <= box.bottom + 1 &&
          b.height >= 44 &&
          el.contains(
            document.elementFromPoint(
              b.left + b.width / 2,
              b.top + b.height / 2,
            ),
          )
        );
      }),
    )
    .toBe(true);
}
async function compareExport(
  page: Page,
  editor: Locator,
  activate: () => Promise<void>,
) {
  const received = page.waitForEvent("download");
  await activate();
  const file = await received;
  expect(file.suggestedFilename()).toBe("story.png");
  const bytes = await readFile(await file.path());
  const matches = await editor.locator("canvas").evaluate(async (el, png) => {
    const live = el as HTMLCanvasElement;
    const blob = new Blob(
      [Uint8Array.from(atob(png), (s) => s.charCodeAt(0))],
      { type: "image/png" },
    );
    const image = await createImageBitmap(blob);
    const out = document.createElement("canvas");
    out.width = image.width;
    out.height = image.height;
    const context = out.getContext("2d")!;
    context.drawImage(image, 0, 0);
    image.close();
    const expected = live
      .getContext("2d")!
      .getImageData(0, 0, live.width, live.height).data;
    const actual = context.getImageData(0, 0, out.width, out.height).data;
    return (
      live.width === out.width &&
      live.height === out.height &&
      actual.every((v, i) => expected[i] === v)
    );
  }, bytes.toString("base64"));
  expect(matches).toBe(true);
  return bytes;
}

test("pinch and drag crop one photo, preserve its neighbour and export the exact canvas", async ({
  page,
}) => {
  test.setTimeout(60000);
  const requests: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || !r.url().startsWith("http://127.0.0.1:4273/"))
      requests.push(r.method());
  });
  const editor = await openStudio(page, 2);
  await geometry(editor, 48, 30);
  const touch = await gestures(page);
  const zoom = editor.getByLabel("Crop zoom");
  const target = editor.getByLabel("Crop target");
  const box = (await editor.locator("canvas").boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 4;
  const button = (name: string) =>
    editor.getByRole("button", { name, exact: true });
  await touch(y, [x - 33, x + 33], [x - 45, x + 45], [x - 66, x + 66]);
  await expect(target).toHaveValue("0");
  await expect(zoom).toHaveValue("200");
  await expect(editor.getByLabel("Crop x")).toHaveValue("50");
  await touch(y, [x], [x - 15], [x - 39]);
  const horizontal = editor.getByLabel("Crop x");
  await expect
    .poll(async () => Number(await horizontal.inputValue()))
    .toBeGreaterThan(50);
  const moved = await horizontal.inputValue();
  await button("Undo / redo").tap();
  await expect(horizontal).toHaveValue("50");
  await button("Undo / redo").tap();
  await expect(horizontal).toHaveValue(moved);
  await target.selectOption("1");
  await expect(zoom).toHaveValue("100");
  await expect(horizontal).toHaveValue("50");
  await reach(button("Move 2 earlier"));
  await button("Move 2 earlier").tap();
  await expect(target).toHaveValue("0");
  await target.selectOption("1");
  await expect(zoom).toHaveValue("200");
  await expect(horizontal).toHaveValue(moved);
  await page.setViewportSize({ width: 390, height: 844 });
  await geometry(editor, 0, 0, 34, 47);
  await editor.getByLabel("Width").selectOption("720");
  await expect(editor.locator("canvas")).toHaveAttribute("height", "1280");
  const bytes = await compareExport(page, editor, () =>
    button("Export image").tap(),
  );
  expect(bytes.readUInt32BE(16)).toBe(720);
  expect(bytes.readUInt32BE(20)).toBe(1280);
  await geometry(editor, 0, 0, 34, 47);
  const again = editor.getByRole("link", { name: "Download again" });
  const repeated = await compareExport(page, editor, () => again.tap());
  expect(repeated.equals(bytes)).toBe(true);
  await button("Zoom in").tap();
  await expect(again).toHaveCount(0);
  await button("Done editing").tap();
  await expect(editor).toBeHidden();
  await expect(page.getByText(/2 photos in the editor/)).toBeVisible();
  await page.getByRole("button", { name: "Edit full screen" }).tap();
  await expect(zoom).toHaveValue("210");
  expect(requests).toEqual([]);
});

test("standalone landscape studio keeps Export and Done reachable with six photos and enlarged text", async () => {
  test.setTimeout(60000);
  const context = await chromium.launchPersistentContext("", {
    channel: process.env.WILL_BROWSER === "edge" ? "msedge" : "chrome",
    headless: true,
    args: ["--app=" + url],
    viewport: null,
    reducedMotion: "reduce",
  });
  try {
    const page = context.pages()[0];
    await page.setViewportSize({ width: 667, height: 375 });
    const editor = await openStudio(page, 6);
    expect(
      await page.evaluate(
        () => matchMedia("(display-mode: standalone)").matches,
      ),
    ).toBe(true);
    await geometry(editor, 44, 44);
    await editor.getByLabel("Layout").selectOption("Hero");
    await editor.getByLabel("Crop target").selectOption("5");
    await editor.getByLabel("Crop zoom").fill("300");
    await editor.getByLabel("Crop y").fill("95");
    await reach(editor.getByRole("button", { name: "Move 6 earlier" }));
    await editor.getByLabel("Format").selectOption("jpeg");
    await reach(editor.getByLabel("Quality"));
    await page.evaluate(
      () => (document.documentElement.style.fontSize = "165%"),
    );
    await page.setViewportSize({ width: 320, height: 568 });
    await geometry(editor, 0, 0, 34, 20);
    await reach(editor.getByLabel("Quality"));
    await page.setViewportSize({ width: 844, height: 390 });
    await geometry(editor, 30, 48);
    await setKeyboard(page, 155, 12);
    await geometry(editor, 30, 48);
    await reach(editor.getByLabel("Crop zoom"));
    await setKeyboard(page, 390);
    await editor.getByLabel("Format").selectOption("png");
    await editor.getByLabel("Width").selectOption("720");
    const touch = await gestures(page);
    const tap = async (el: Locator) => {
      const b = (await el.boundingBox())!;
      await touch(b.y + b.height / 2, [b.x + b.width / 2]);
    };
    const bytes = await compareExport(page, editor, () =>
      tap(editor.getByRole("button", { name: "Export image" })),
    );
    expect(bytes.readUInt32BE(20)).toBe(1280);
    await geometry(editor, 30, 48);
    await tap(editor.getByRole("button", { name: "Done editing" }));
    await expect(editor).toBeHidden();
    await expect(page.getByLabel("Crop zoom")).toHaveValue("300");
  } finally {
    await context.close();
  }
});

test("small phone exports square and resize modes and recovers from a failed encode", async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  const editor = await openStudio(page, 1);
  await geometry(editor, 0, 0, 0);
  // The fingers can land either side of a narrow 9:16 preview.
  const b = (await editor.locator("canvas").boundingBox())!;
  const x = b.x + b.width / 2,
    y = b.y + b.height / 2;
  const touch = await gestures(page);
  await touch(y, [x - 75, x + 75], [x - 96, x + 96], [x - 120, x + 120]);
  await expect(editor.getByLabel("Crop zoom")).toHaveValue("160");
  const reset = editor.getByRole("button", { name: "Reset crop" });
  await reach(reset);
  await reset.tap();
  await expect(editor.getByLabel("Crop zoom")).toHaveValue("100");
  const issues = await new AxeBuilder({ page })
    .include(".studio-screen")
    .analyze();
  expect(issues.violations.map((v) => v.id)).toEqual([]);
  const layout = editor.getByLabel("Layout"),
    save = editor.getByRole("button", { name: "Export image" });
  await layout.selectOption("Highlight");
  await editor.getByLabel("Width").selectOption("720");
  await editor.getByLabel("Crop zoom").fill("170");
  await page.evaluate(() => {
    const orig = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (cb) {
      HTMLCanvasElement.prototype.toBlob = orig;
      cb(null);
    };
  });
  await save.tap();
  await expect(editor.getByRole("alert")).toContainText("Export failed");
  await expect(editor.getByLabel("Crop zoom")).toHaveValue("170");
  const square = await compareExport(page, editor, () => save.tap());
  expect(square.readUInt32BE(20)).toBe(720);
  await layout.selectOption("Resize");
  await expect(editor.getByLabel("Crop zoom")).toHaveCount(0);
  const resized = await compareExport(page, editor, () => save.tap());
  expect(resized.readUInt32BE(20)).toBe(480);
  await page.keyboard.press("Escape");
  await expect(editor).toBeHidden();
});

test("a stale export cannot download an earlier crop and an encoder fallback shows the real format", async ({
  page,
}) => {
  const editor = await openStudio(page, 1);
  const save = editor.getByRole("button", { name: "Export image" });
  const again = editor.getByRole("link", { name: "Download again" });
  await editor.getByLabel("Width").selectOption("720");
  await editor.getByLabel("Format").selectOption("webp");
  const downloads: string[] = [];
  page.on("download", (file) => downloads.push(file.suggestedFilename()));
  await page.evaluate(() => {
    const proto = HTMLCanvasElement.prototype;
    const encode = proto.toBlob;
    proto.toBlob = function (callback) {
      window.addEventListener(
        "finish-encoding",
        () => callback(new Blob(["old"], { type: "image/webp" })),
        { once: true },
      );
      proto.toBlob = function (cb) {
        encode.call(this, cb, "image/png");
      };
    };
  });
  await save.tap();
  await editor.getByRole("button", { name: "Zoom in" }).tap();
  await page.evaluate(() => window.dispatchEvent(new Event("finish-encoding")));
  await expect(again).toHaveCount(0);
  await compareExport(page, editor, () => save.tap());
  await expect(editor.getByRole("status")).toContainText("story.png");
  await expect(editor.getByRole("status")).toContainText("px · PNG");
  expect(downloads).toEqual(["story.png"]);
  await editor.getByRole("button", { name: "Done editing" }).tap();
  await expect(editor).toBeHidden();
  await page.getByLabel("Choose photos").setInputFiles({
    name: "broken.png",
    mimeType: "image/png",
    buffer: Buffer.from("invalid"),
  });
  await expect(
    page.getByText(/each up to 10 MB and 24 megapixels/),
  ).toBeVisible();
  await expect(page.getByLabel("Crop zoom")).toHaveValue("110");
  await expect(
    page.getByRole("link", { name: "Download again" }),
  ).toBeVisible();
});

test("a swipe near the divider or across a range scrolls without editing the photo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  const editor = await openStudio(page, 2);
  await geometry(editor, 45, 45);
  const tools = editor.getByRole("region", { name: "Editing controls" });
  const zoom = editor.getByLabel("Crop zoom");
  await editor.getByLabel("Crop target").selectOption("1");
  await zoom.fill("180");
  const touch = await gestures(page);
  const bounds = (await tools.boundingBox())!;
  for (const x of [bounds.x + 6, bounds.x + bounds.width * 0.25]) {
    await tools.evaluate((el) => (el.scrollTop = 0));
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const y = bounds.y + bounds.height - 24;
    await touch([y, y - 25, y - 85, y - 160], [x], [x], [x], [x]);
    await expect
      .poll(() => tools.evaluate((el) => el.scrollTop))
      .toBeGreaterThan(20);
    await expect(zoom).toHaveValue("180");
    await expect(editor.getByLabel("Crop y")).toHaveValue("50");
    await expect(editor.getByLabel("Crop x")).toHaveValue("50");
  }
  await editor.getByRole("button", { name: "Undo / redo" }).tap();
  await expect(zoom).toHaveValue("100");
});
