import { expect, type Page, type APIRequestContext } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

export async function checkGallery(
  page: Page,
  guest: APIRequestContext,
  origin: string,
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
  const add = async (title: string) => {
    await page.getByLabel("Choose a file").setInputFiles(file);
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
  await add("First");
  await click("Save draft");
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
  await click("Edit");
  page.once("dialog", (d) => d.dismiss());
  await click("Publish photo");
  expect(await publicPhotos()).toEqual([]);
  await confirm("Publish photo");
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
  await page.getByLabel("Title", { exact: true }).fill("Edited");
  await page.getByLabel("Or choose from Private Archive").selectOption("0");
  await expect(page.locator(".photo-proof img")).toHaveAttribute(
    "src",
    /^blob:/,
  );
  await confirm("Publish changes");
  await expect(page.getByRole("heading", { name: "Edited" })).toBeVisible();
  const replaced = (await publicPhotos())[0].id;
  expect(replaced).not.toBe(id);
  expect((await guest.get(feed + "/" + id)).status()).toBe(404);
  id = replaced;
  await add("Second");
  await confirm("Publish photo");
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
}
