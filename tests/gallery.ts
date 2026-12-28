import { readFile } from "node:fs/promises";
import { expect, type Page, type APIRequestContext } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { fits, setKeyboard } from "./keyboardViewport";

export async function checkGallery(
  page: Page,
  guest: APIRequestContext,
  origin: string,
  phrase: string,
) {
  const owner = page.context().request;
  const base = origin + "/api/gallery/",
    api = base + "owner",
    feed = base + "public";
  const publicPhotos = async () => {
    const r = await guest.get(feed);
    expect(r.status()).toBe(200);
    expect(r.headers()["access-control-allow-origin"]).toBe(
      "https://me-myself.limziwei2004.workers.dev",
    );
    return r.json();
  };
  expect((await guest.get(api)).status()).toBe(401);
  expect(await publicPhotos()).toEqual([]);
  const headers = { Origin: origin, "X-Will-Intent": "gallery" };
  const invalid = {
    action: "draft",
    revision: "0",
    id: "",
    title: "X",
    alt: "photo",
    category: "City",
    caption: "",
    image: {
      name: "bad.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("bad"),
    },
    thumb: {
      name: "bad.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from("bad"),
    },
  };
  expect(
    (await guest.post(api, { headers, multipart: invalid })).status(),
  ).toBe(401);
  expect(
    (
      await owner.post(api, {
        headers: { ...headers, Origin: "https://example.invalid" },
        multipart: invalid,
      })
    ).status(),
  ).toBe(403);
  expect(
    (await owner.post(api, { headers, multipart: invalid })).status(),
  ).toBe(415);
  await page.goto(origin + "/app/archive");

  const png = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 2800;
    c.height = 1200;
    const g = c.getContext("2d")!;
    g.fillStyle = "#396";
    g.fillRect(0, 0, 1000, 400);
    return c.toDataURL().split(",")[1];
  });
  const file = {
    name: "private-original.png",
    mimeType: "image/png",
    buffer: Buffer.concat([
      Buffer.from(png, "base64"),
      Buffer.from("private-marker"),
    ]),
  };
  await page.getByLabel("Save photos").setInputFiles(file);
  await expect(
    page.getByText("private-original.png", { exact: true }),
  ).toBeVisible();
  await page.getByText("Manage Me-Myself gallery").click();
  await expect(page.getByText("OWNER ONLY · ME-MYSELF GALLERY")).toBeVisible();
  await page
    .getByLabel("Choose a file")
    .setInputFiles({ ...file, buffer: Buffer.from("invalid") });
  await expect(
    page.getByRole("button", { name: "Publish photo" }),
  ).toBeDisabled();
  await expect(page.getByRole("alert")).toContainText("could not be opened");
  const add = async (title: string, openChooser = false) => {
    const input = page.getByLabel("Choose a file");
    if (openChooser) {
      const chooser = page.waitForEvent("filechooser");
      await input.click();
      await (await chooser).setFiles(file);
    } else await input.setInputFiles(file);
    await expect(page.locator(".photo-proof img")).toBeVisible();
    await page.getByLabel("Title", { exact: true }).fill(title);
    await page.getByLabel("Alt text").fill("A green rectangle on white");
    await page.getByLabel("Caption (optional)").fill("A <b>test</b>.");
  };
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const confirm = (name: string) => {
    page.once("dialog", (d) => d.accept());
    return click(name);
  };
  const originalSize = page.viewportSize()!;
  await page.setViewportSize({ width: 844, height: 390 });
  await add("First", true);
  await page.getByLabel("Replace photo").setInputFiles([]);
  await expect(page.locator(".photo-proof img")).toBeVisible();
  await setKeyboard(page, 160, 16);
  await click("Go to photo actions");
  await expect(
    page.getByRole("group", { name: "Photo actions", exact: true }),
  ).toBeFocused();
  await fits(page.getByRole("button", { name: "Save draft", exact: true }));
  await fits(page.getByRole("button", { name: "Cancel", exact: true }));
  await click("Cancel");
  const discard = page.getByRole("dialog", {
    name: "Discard gallery changes?",
  });
  await setKeyboard(page, 160, 16);
  async function visibleAction(button: ReturnType<Page["getByRole"]>) {
    await button.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await fits(button);
    expect(
      await button.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(
            rect.x + rect.width / 2,
            rect.y + rect.height / 2,
          ),
        );
      }),
    ).toBe(true);
  }
  const keep = discard.getByRole("button", { name: "Keep editing" });
  await visibleAction(discard.getByRole("button", { name: "Discard changes" }));
  await visibleAction(keep);
  await keep.click();
  await expect(discard).toBeHidden();
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toHaveValue("First");
  expect((await (await owner.get(api)).json()).photos).toEqual([]);
  await setKeyboard(page, 390);
  await click("Save draft");
  const save = page.getByRole("dialog", { name: "Save a private draft?" });
  const saveButton = save.getByRole("button", { name: "Save private draft" });
  await setKeyboard(page, 160, 16);
  await visibleAction(save.getByRole("button", { name: "Keep editing" }));
  await visibleAction(saveButton);
  await saveButton.click();
  await expect(save).toBeHidden();
  await setKeyboard(page, 390);
  await page.setViewportSize(originalSize);
  await expect(page.getByText("Private draft saved.")).toBeVisible();
  const state = await (await owner.get(api)).json();
  let id = state.photos[0].id;
  expect(await publicPhotos()).toEqual([]);
  for (const suffix of ["", "/thumb"]) {
    const url = "/" + id + suffix;
    expect((await guest.get(feed + url)).status()).toBe(404);
    expect((await guest.get(api + url)).status()).toBe(401);
    const preview = await owner.get(api + url);
    expect(preview.headers()["content-type"]).toBe("image/jpeg");
    expect((await preview.body()).includes("private-marker")).toBe(false);
  }
  expect(
    (
      await owner.post(api, {
        headers,
        multipart: { action: "delete", id, revision: "0" },
      })
    ).status(),
  ).toBe(409);
  await page.reload();
  await page.setViewportSize({ width: 667, height: 375 });
  // The owner-only viewer loads the full draft without publishing or editing it.
  const full = page.getByRole("dialog", { name: "Photo preview" });
  await click("Open full screen · First");
  await expect(full.getByRole("img")).toHaveAttribute(
    "src",
    "/api/gallery/owner/" + id,
  );
  await full.getByRole("button", { name: "Zoom in" }).click();
  await expect(full.getByRole("button", { name: /150%/ })).toBeVisible();
  await full.getByRole("button", { name: "Close photo preview" }).click();
  await expect(full).toBeHidden();
  expect((await (await owner.get(api)).json()).revision).toBe(state.revision);
  expect(await publicPhotos()).toEqual([]);
  await click("Edit");
  const unsaved = page.getByLabel("Title", { exact: true });
  await unsaved.fill("Unsaved edit");
  await click("Cancel");
  await setKeyboard(page, 148, 12);
  const discardButton = discard.getByRole("button", {
    name: "Discard changes",
  });
  await visibleAction(discardButton);
  await discardButton.click();
  await expect(discard).toBeHidden();
  await setKeyboard(page, 375);
  await expect(unsaved).toHaveValue("");
  await page.setViewportSize(originalSize);
  await click("Edit");
  await expect(unsaved).toHaveValue("First");
  async function publishOne(name: string) {
    await click(name);
    await page
      .getByRole("dialog", { name: "Publish this photo?" })
      .getByRole("button", { name: "Confirm publication" })
      .click();
  }
  await click("Publish photo");
  const publishReview = page.getByRole("dialog", {
    name: "Publish this photo?",
  });
  await publishReview.getByRole("button", { name: "Keep editing" }).click();
  await expect(publishReview).toBeHidden();
  expect(await publicPhotos()).toEqual([]);
  await publishOne("Publish photo");
  await expect(page.getByText("Published on Me-Myself.")).toBeVisible();
  expect(await publicPhotos()).toEqual([
    {
      id,
      title: "First",
      category: "Nature",
      alt: "A green rectangle on white",
      caption: "A <b>test</b>.",
    },
  ]);
  for (const suffix of ["", "/thumb"])
    expect((await guest.get(feed + "/" + id + suffix)).status()).toBe(200);
  await click("Edit");
  const beforeEditing = page.viewportSize()!;
  await page.setViewportSize({ width: 320, height: 720 });
  const editor = page.getByLabel("Title", { exact: true });
  await editor.fill("Edited");
  await setKeyboard(page, 300, 24);
  await fits(editor);
  await setKeyboard(page, 720);
  await page
    .getByRole("button", { name: "Browse options for Category", exact: true })
    .click();
  const categories = page.getByRole("dialog", {
    name: "Browse options for Category",
    exact: true,
  });
  await setKeyboard(page, 165, 18);
  const food = categories.getByRole("button", { name: "Food", exact: true });
  await food.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await fits(food);
  await food.click();
  const category = page.getByRole("combobox", {
    name: "Category",
    exact: true,
  });
  await expect(category).toHaveValue("Food");
  await category.selectOption("Nature");
  await setKeyboard(page, 720);
  await page.setViewportSize(beforeEditing);
  await page.getByLabel("Or choose from Private Archive").selectOption("0");
  await expect(page.locator(".photo-proof img")).toHaveAttribute(
    "src",
    /^blob:/,
  );
  await publishOne("Publish changes");
  await expect(page.getByRole("heading", { name: "Edited" })).toBeVisible();
  const replaced = (await publicPhotos())[0].id;
  expect(replaced).not.toBe(id);
  expect((await guest.get(feed + "/" + id)).status()).toBe(404);
  id = replaced;
  await add("Second");
  await publishOne("Publish photo");
  await expect(page.getByRole("heading", { name: "Second" })).toBeVisible();
  await page
    .getByRole("article", { name: "Second" })
    .getByRole("button", { name: "Move earlier" })
    .click();
  await expect(page.getByText("Moved earlier.")).toBeVisible();
  expect((await publicPhotos()).map((p: { title: string }) => p.title)).toEqual(
    ["Second", "Edited"],
  );
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
  ).toEqual([]);
  await page.screenshot({
    path: "test-results/gallery-desktop.png",
    fullPage: true,
  });
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.screenshot({
    path: "test-results/gallery-mobile.png",
    fullPage: true,
  });
  await page.setViewportSize(size);
  await page
    .getByRole("article", { name: "Edited" })
    .getByRole("button", { name: "Unpublish" })
    .click({ trial: true });
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("article", { name: "Edited" })
    .getByRole("button", { name: "Unpublish" })
    .click();
  await expect(
    page.getByText("Unpublished. Saved as a private draft."),
  ).toBeVisible();
  for (const suffix of ["", "/thumb"])
    expect((await guest.get(feed + "/" + id + suffix)).status()).toBe(404);
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("article", { name: "Edited" })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("Photo removed from the gallery.")).toBeVisible();
  expect((await owner.get(api + "/" + id)).status()).toBe(404);
  await confirm("Delete");
  await expect(page.getByText(/No gallery photos yet/)).toBeVisible();
  expect(await publicPhotos()).toEqual([]);

  await page.getByText("Prepare a batch or publish drafts").click();
  const batchFiles = Array.from({ length: 11 }, (_, n) => ({
    ...file,
    name: "example-" + n + ".png",
  }));
  const uploadFiles = page.getByLabel("Add files to batch");
  await uploadFiles.setInputFiles(batchFiles);
  await expect(
    page.getByText("Choose up to ten photos in total."),
  ).toBeVisible();
  await uploadFiles.setInputFiles(batchFiles.slice(0, 10));
  // Full-size files are prepared sequentially. Check progress per file, then
  // ensure the entire queue becomes editable, including the last draft.
  const drafts = batchFiles
    .slice(0, 10)
    .map((_, i) =>
      page.getByLabel("Include draft " + (i + 1), { exact: true }),
    );
  for (const draft of drafts)
    await expect(draft).toBeChecked({ timeout: 15000 });
  await expect(page.getByText(/Review the prepared copies/)).toBeVisible();
  for (const draft of drafts) await expect(draft).toBeEnabled();
  await click("Clear local queue");
  expect((await (await owner.get(api)).json()).photos).toEqual([]);

  await page
    .getByLabel("Add files to batch")
    .setInputFiles([
      file,
      { ...file, name: "bad.png", buffer: Buffer.from("broken") },
      { ...file, name: "also-private.png" },
    ]);
  await expect(page.getByText(/Review the prepared copies/)).toBeVisible({
    timeout: 15000,
  });
  await expect(page.getByText(/could not be opened/)).toBeVisible();
  await page
    .getByRole("article", { name: "Batch photo 2" })
    .getByText("Remove from queue")
    .click();
  for (const n of [1, 2]) {
    await page.getByLabel("Photo " + n + " title").fill("Batch " + n);
    await page
      .getByLabel("Photo " + n + " alt text")
      .fill("Green rectangle " + n);
  }
  await page.getByLabel("Apply category").selectOption("City");
  await page
    .getByRole("article", { name: "Batch photo 1" })
    .getByText("Down", { exact: true })
    .click();
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  await page.setViewportSize({ width: 667, height: 375 });
  await visibleAction(page.getByRole("button", { name: "Clear local queue" }));
  await visibleAction(
    page.getByRole("button", { name: "Upload private drafts" }),
  );
  page.once("dialog", (d) => d.dismiss());
  await click("Upload private drafts");
  await page.setViewportSize(size);
  expect((await (await owner.get(api)).json()).photos).toEqual([]);
  await page.route(
    api,
    async (route) => {
      if (route.request().method() === "POST") {
        await route.fetch();
        await route.abort();
        return;
      }
      await route.continue();
    },
    { times: 1 },
  );
  await confirm("Upload private drafts");
  await expect(page.getByText(/Outcome unknown/).first()).toBeVisible();
  await expect(
    page.getByText("Check current catalogue", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Upload private drafts", { exact: true }),
  ).toBeDisabled();
  await expect(page.getByLabel("Photo 1 title")).toHaveCount(0);
  await page.getByText("Reveal private preview · 1").click();
  await expect(page.getByLabel("Photo 1 title")).toBeVisible();
  await page
    .getByRole("article", { name: "Batch photo 1" })
    .getByRole("button", { name: /Open full screen/ })
    .click();
  await expect(full.getByRole("button", { name: "Zoom in" })).toBeEnabled();
  await expect(full.getByRole("button", { name: "Next photo" })).toHaveCount(0);
  await full.getByRole("button", { name: "Close photo preview" }).click();
  await expect(full).toBeHidden();
  await expect(page.getByLabel("Photo 2 title")).toHaveCount(0);
  await page.getByText("Hide private preview · 1").click();
  let checks = 0,
    mutations = 0;
  const audit = (r: import("@playwright/test").Request) => {
    if (!r.url().startsWith(api)) return;
    if (r.method() === "GET" && r.url() === api) checks++;
    else if (r.method() !== "GET") mutations++;
  };
  page.on("request", audit);
  for (let i = 1; i <= 10; i++) {
    await page.route(api, (route) => route.abort(), { times: 1 });
    await click("Check catalogue");
    await expect.poll(() => checks).toBe(i);
    await expect(page.getByText(/Catalogue check unavailable/)).toBeVisible();
    await expect(
      page.getByText("Upload private drafts", { exact: true }),
    ).toBeDisabled();
    expect(mutations).toBe(0);
  }
  await click("Check catalogue");
  await expect(page.getByText(/Catalogue checked/)).toContainText(
    "Found in catalogue · 1",
  );
  page.off("request", audit);
  expect([checks, mutations]).toEqual([11, 0]);
  expect(await publicPhotos()).toEqual([]);
  await expect(page.getByLabel("Photo 1 title")).toHaveValue("Batch 1");
  await page.evaluate(() => {
    const original = window.fetch.bind(window);
    const ids: string[] = [];
    window.fetch = async (url, init) => {
      if (
        String(url) === "/api/gallery/owner" &&
        init?.body instanceof FormData &&
        init.body.get("action") === "draft"
      ) {
        ids.push(String(init.body.get("operation")));
        if (ids.length === 1) throw new TypeError("Synthetic connection loss");
        document.body.dataset.sameId = String(
          ids[0] === ids[1] && ids[0].length > 0,
        );
        window.fetch = original;
      }
      return original(url, init);
    };
  });
  await confirm("Upload private drafts");
  await click("Check current catalogue");
  await expect(
    page.getByText(/Not saved. Review before retrying/),
  ).toBeVisible();
  await confirm("Upload private drafts");
  await expect(page.locator("body")).toHaveAttribute("data-same-id", "true");
  await expect(page.getByText(/1 private draft saved/)).toBeVisible();
  expect(await publicPhotos()).toEqual([]);
  await page.getByLabel("Select draft · Batch 1").check();
  await page.getByLabel("Select draft · Batch 2").check();
  await click("Review publication");
  page.once("dialog", (d) => d.dismiss());
  await click("Publish reviewed drafts");
  expect(await publicPhotos()).toEqual([]);
  await confirm("Publish reviewed drafts");
  await expect(page.getByText(/2 photos published/)).toBeVisible();
  const published = await publicPhotos();
  expect(published.map((p: { title: string }) => p.title)).toEqual([
    "Batch 2",
    "Batch 1",
  ]);
  expect(
    published.every((p: { category: string }) => p.category === "City"),
  ).toBe(true);
  expect(JSON.stringify(published)).not.toMatch(
    /receipts|private-marker|private-original/,
  );

  await page.getByText("Back up or recover photos").click();
  const password = page.getByLabel("Gallery file passphrase");
  const unlock = () => password.fill("synthetic photo backup");
  await unlock();
  await page.getByLabel("Export copy · Batch 1").check();
  const download = page.waitForEvent("download", { timeout: 12000 });
  await click("Download encrypted photos");
  await page.getByLabel("Current owner password").fill(phrase);
  await click("Verify and continue");
  const backup = await readFile(await (await download).path());
  expect(backup.includes("Batch 1")).toBe(false);
  async function open(buffer: Buffer) {
    await unlock();
    await page.getByLabel("Open photo backup").setInputFiles({
      name: "test.willphotos",
      mimeType: "application/octet-stream",
      buffer,
    });
  }
  await open(backup.subarray(0, backup.length - 1));
  await expect(page.getByText(/Unable to verify this file/)).toBeVisible();
  await open(backup);
  await expect(page.getByText(/1 already present/)).toBeVisible();
  expect(await publicPhotos()).toEqual(published);
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("article", { name: "Batch 1", exact: true })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("Photo removed from the gallery.")).toBeVisible();
  await open(backup);
  await expect(page.getByText(/1 staged for local review/)).toBeVisible();
  await expect(page.getByLabel("Include draft 1")).not.toBeChecked();
  await expect(page.getByLabel("Photo 1 title")).toHaveValue("Batch 1");
  await page.getByLabel("Include draft 1").check();
  await confirm("Upload private drafts");
  await expect(page.getByText(/1 private draft saved/)).toBeVisible();
  expect(await publicPhotos()).toEqual(published.slice(0, 1));
  const recovered = (await (await owner.get(api)).json()).photos[1];
  expect(recovered.published).toBe(false);
  expect(recovered.id).not.toBe(published[1].id);
  expect((await guest.get(feed + "/" + recovered.id)).status()).toBe(404);
  await open(backup);
  await expect(page.getByText(/1 already present/)).toBeVisible();

  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("article", { name: "Batch 1", exact: true })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("Photo removed from the gallery.")).toBeVisible();
  const before = await (await owner.get(api)).json();
  await open(backup);
  await expect(
    page.getByText("Previously restored, now missing"),
  ).toBeVisible();
  await expect(page.getByLabel("Include draft 1")).toHaveCount(0);
  page.once("dialog", (d) => d.accept());
  await page.getByText(/Stage new private copy/).click();
  await expect(page.getByLabel("Include draft 1")).not.toBeChecked();
  expect(await (await owner.get(api)).json()).toEqual(before);
  await page.getByLabel("Include draft 1").check();
  await confirm("Upload private drafts");
  await expect(page.getByText(/1 private draft saved/)).toBeVisible();
  const after = await (await owner.get(api)).json();
  expect(after.photos).toHaveLength(2);
  expect(after.photos[1].published).toBe(false);
  expect(after.receipts.at(-1)[0]).not.toEqual(before.receipts.at(-1)[0]);
  expect(after.receipts.at(-1)[2]).toEqual(before.receipts.at(-1)[2]);
  await open(backup);
  await expect(page.getByText(/1 already present/)).toBeVisible();
  expect(await publicPhotos()).toEqual(published.slice(0, 1));

  // Exercise the actual signed-in UI against an isolated catalogue.
  // Drop every write at the test boundary and count all attempts, including publication.
  const isolated = await page.context().newPage();
  let writes = 0;
  let operation = "";
  let removed = false;
  try {
    await isolated.route(api, async (route) => {
      const request = route.request();
      if (request.method() === "GET") {
        await route.fulfill({
          json: {
            photos: [],
            limit: 100,
            revision: removed ? 2 : 1,
            receipts: removed ? [[operation, "f".repeat(32)]] : [],
          },
        });
        return;
      }
      writes++;
      const multipart = request.postDataBuffer()?.toString("latin1") ?? "";
      const op = multipart.match(
        /name="operation"\r\n\r\n([a-f0-9]{32})\r\n/,
      )?.[1];
      if (!op || op === operation)
        throw Error("Expected a fresh draft operation");
      operation = op;
      await route.abort();
    });
    await isolated.goto(origin + "/app/archive/gallery");
    const batch = isolated.getByText("Prepare a batch or publish drafts");
    await batch.click();
    for (let i = 1; i <= 10; i++) {
      removed = false;
      await isolated.getByLabel("Add files to batch").setInputFiles(file);
      await isolated.getByLabel("Photo 1 title").fill("Synthetic");
      await isolated.getByLabel("Photo 1 alt text").fill("Green rectangle");
      isolated.once("dialog", (d) => d.accept());
      await isolated
        .getByRole("button", { name: "Upload private drafts" })
        .click();
      await expect(
        isolated.getByText("Upload outcome unknown", { exact: true }),
      ).toBeVisible();
      removed = i === 10;
      await isolated
        .getByText("Check current catalogue", { exact: true })
        .click();
      await expect(isolated.getByText(/Catalogue checked/)).toBeVisible();
      if (removed) {
        isolated.once("dialog", (d) => d.accept());
        await isolated
          .getByRole("button", { name: "Stage new private copy", exact: true })
          .click();
        await expect(isolated.getByLabel("Include draft 1")).not.toBeChecked();
        expect(writes).toBe(i);
        await isolated.getByLabel("Include draft 1").check();
        isolated.once("dialog", (d) => d.accept());
        await isolated
          .getByRole("button", { name: "Upload private drafts" })
          .click();
        await expect(
          isolated.getByText("Upload outcome unknown", { exact: true }),
        ).toBeVisible();
      }
      await isolated.reload();
      await batch.click();
      await isolated
        .getByText("Lost an upload after closing this tab?")
        .click();
      await isolated
        .getByText("Refresh hosted photos", { exact: true })
        .click();
      await expect(isolated.getByText(/Catalogue checked/)).toBeVisible();
      await expect(isolated.getByLabel("Include draft 1")).toHaveCount(0);
      expect(writes).toBe(i + Number(removed));
    }
  } finally {
    await isolated.close();
  }
  expect(await (await owner.get(api)).json()).toEqual(after);
  const previous = page.viewportSize()!;
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto(origin + "/app/archive/gallery");
  const original = after.photos[0];
  const originalURL = api + "/" + original.id;
  const pixels = await (await owner.get(originalURL)).body();
  const edit = page
    .locator(".photo-entry")
    .first()
    .getByRole("button", { name: "Edit in Creative Studio" });
  await edit.click();
  const studio = page.locator("dialog.studio-screen");
  await studio.getByRole("button", { name: "Zoom in" }).click();
  await studio.getByRole("button", { name: "Export image" }).click();
  const sheet = page.locator(".story-export");
  await sheet.getByRole("button", { name: "Save private copy" }).click();
  await page.getByRole("button", { name: "Keep editing" }).click();
  expect(await (await owner.get(api)).json()).toEqual(after);
  let attempts = 0;
  await page.route(api, async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    attempts++;
    if (attempts === 1) return route.fulfill({ status: 409 });
    expect((await route.fetch()).ok()).toBe(true);
    await route.abort("failed");
  });
  async function submitCopy() {
    await sheet.getByRole("button", { name: "Save private copy" }).click();
    await sheet.getByRole("button", { name: "Save private draft" }).click();
  }
  await submitCopy();
  await expect(sheet.getByRole("alert")).toContainText("Gallery changed");
  expect(await (await owner.get(api)).json()).toEqual(after);
  await submitCopy();
  await expect(
    sheet.getByText(/Private draft saved\. Original unchanged/),
  ).toBeVisible();
  await sheet.getByRole("button", { name: "Back to Gallery" }).click();
  await expect(page.locator(".open-photo:focus")).toHaveAccessibleName(
    / · edit$/,
  );
  await page.unroute(api);
  expect(attempts).toBe(2);
  const result = await (await owner.get(api)).json();
  expect(result.photos).toHaveLength(3);
  expect(result.photos.slice(0, 2)).toEqual(after.photos);
  const draft = result.photos[2];
  expect(draft).toMatchObject({
    published: false,
    alt: original.alt,
    category: original.category,
    caption: original.caption,
  });
  expect(draft.title).toContain(" · edit");
  expect(draft.id).not.toBe(original.id);
  expect((await (await owner.get(originalURL)).body()).equals(pixels)).toBe(
    true,
  );
  expect(
    (await (await owner.get(api + "/" + draft.id)).body()).equals(pixels),
  ).toBe(false);
  expect(await publicPhotos()).toEqual(published.slice(0, 1));
  await page.setViewportSize(previous);
}
