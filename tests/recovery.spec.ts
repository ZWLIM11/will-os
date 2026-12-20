import { test, expect, type Page } from "@playwright/test";
import { seal } from "../src/database/crypto";
import { kinds, type Row } from "../src/database/store";
const phrase = "synthetic recovery fixture";
const now = "2026-12-14T02:00:00.000Z";
const make = (kind: Row["kind"], v: Row["v"]): Row => ({
  id: crypto.randomUUID(),
  updated: now,
  kind,
  v: { date: "2026-12-14", title: "Example", ...v },
});
const finance = make("finance", { type: "Expense", amount: "13" });
const note = make("note", { body: "<img src=x onerror=alert(1)>" });
const revision = make("revision", { source: note.id, body: "Earlier" });
const keep = [
  note,
  revision,
  make("agenda", { status: "Open" }),
  make("document", { file: "data:application/pdf;base64,JVBERi0=" }),
];
async function records(p: Page, insert: Row[] = []) {
  return p.evaluate(
    (rows) =>
      new Promise<Row[]>((resolve, reject) => {
        const request = indexedDB.open("will-local-demo");
        request.onsuccess = () => {
          const db = request.result,
            tx = db.transaction("rows", "readwrite"),
            store = tx.objectStore("rows");
          rows.forEach((row) => store.put(row));
          const list = store.getAll();
          tx.oncomplete = () => {
            db.close();
            resolve(list.result);
          };
          tx.onabort = () => reject(Error("fixture"));
        };
      }),
    insert,
  );
}
async function open(
  p: Page,
  rows: Row[],
  all = false,
  legacy = false,
  pass = phrase,
) {
  const f = await seal(
    rows,
    phrase,
    legacy ? undefined : all ? [...kinds] : ["finance"],
  );
  await p.getByLabel("Transfer passphrase").fill(pass);
  await p.getByLabel("Open transfer").setInputFiles({
    name: "fixture.will",
    mimeType: "application/octet-stream",
    buffer: Buffer.from(await f.arrayBuffer()),
  });
}
async function includeReviewed(p: Page) {
  await p.getByText(/deletion history uncertain/).click();
  await p.getByText(/Include all reviewed items/).click();
}
test.beforeEach(async ({ page }) => {
  await page.goto("/app/settings");
  await page.getByText("Merge from another device").click();
});
test("partial recovery preserves unrelated categories, rejects stale previews and verifies conflicts", async ({
  page,
}) => {
  page.on("dialog", (d) => d.accept());
  const before = await records(page, keep);
  await page.reload();
  await page.getByText("Merge from another device").click();
  await expect(page.getByText("note (1)", { exact: true })).toBeVisible();
  await open(page, [finance], false, false, "incorrect passphrase");
  await expect(page.getByText(/Cannot verify this file/)).toBeVisible();
  expect(await records(page)).toEqual(before);
  await open(page, [finance]);
  await expect(page.getByLabel("Replace the entire")).toHaveCount(0);
  await includeReviewed(page);
  await page.getByText("Confirm merge").click();
  await expect(page.getByText("Merged successfully")).toBeVisible();
  expect(await records(page)).toEqual(
    expect.arrayContaining([...keep, finance]),
  );
  await open(page, [finance]);
  await expect(page.getByText("Confirm merge")).toBeDisabled();
  await page.getByText("Discard transfer").click();
  const change = { ...finance, v: { ...finance.v, amount: "52" } };
  await open(page, [change]);
  await expect(page.getByText("Confirm merge")).toBeDisabled();
  await page.getByLabel("Use incoming finance").check();
  const concurrent = await records(page, [
    { ...finance, v: { ...finance.v, amount: "72" } },
  ]);
  await page.getByText("Confirm merge").click();
  await expect(page.getByText(/No changes committed/)).toBeVisible();
  expect(await records(page)).toEqual(concurrent);
  await page.reload();
  await page.getByText("Merge from another device").click();
  await open(page, [change]);
  await page.getByLabel("Use incoming finance").check();
  await page.getByText("Confirm merge").click();
  await expect(page.getByText("Merged successfully")).toBeVisible();
  expect(await records(page)).toContainEqual(change);
});
test("legacy recovery and checkpoint-gated replacement, cancellation and transaction abort", async ({
  page,
}) => {
  await open(page, keep, false, true);
  await includeReviewed(page);
  await expect(page.getByText(/Legacy file/)).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Confirm merge").click();
  await expect(page.getByText("Merged successfully")).toBeVisible();
  const original = await records(page);
  expect(original).toHaveLength(keep.length);
  expect(original).toEqual(expect.arrayContaining(keep));
  await open(page, [finance], true);
  await page.getByLabel("Replace the entire").check();
  const apply = page.getByText("Confirm full replacement");
  await expect(apply).toBeDisabled();
  await page.getByLabel("Checkpoint passphrase").fill(phrase);
  const ready = page.waitForEvent("download");
  await page.getByText("Download encrypted checkpoint").click();
  const path = await (await ready).path();
  await page.getByLabel("Checkpoint passphrase").fill(phrase);
  await page.getByLabel("Verify saved checkpoint").setInputFiles(path);
  await page.getByLabel("Type REPLACE").fill("REPLACE");
  page.once("dialog", (d) => d.dismiss());
  await apply.click();
  expect(await records(page)).toEqual(original);
  await page.evaluate(() => {
    const clear = IDBObjectStore.prototype.clear;
    IDBObjectStore.prototype.clear = function () {
      const request = clear.call(this);
      request.addEventListener("success", () => this.transaction.abort());
      return request;
    };
  });
  page.once("dialog", (d) => d.accept());
  await apply.click();
  await expect(page.getByText(/No changes committed/)).toBeVisible();
  expect(await records(page)).toEqual(original);
});
test("quota failure leaves an existing note intact", async ({ page }) => {
  const before = await records(page, [note]);
  await page.reload();
  await page.getByText("Merge from another device").click();
  await expect(page.getByText("note (1)", { exact: true })).toBeVisible();
  await open(page, [finance]);
  await includeReviewed(page);
  await expect(page.getByText("Confirm merge")).toBeEnabled();
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException("Synthetic quota", "QuotaExceededError");
    };
  });
  page.once("dialog", (d) => d.accept());
  await page.getByText("Confirm merge").click();
  await expect(page.getByText(/No changes committed/)).toBeVisible();
  expect(await records(page)).toEqual(before);
});

test("complete recovery replaces only after matching checkpoint and explicit confirmation", async ({
  page,
}) => {
  await records(page, [note]);
  await page.reload();
  await page.getByText("Merge from another device").click();
  await expect(page.getByText("note (1)", { exact: true })).toBeVisible();
  await open(page, [finance], true);
  await page.getByLabel("Replace the entire").check();
  await page.getByLabel("Checkpoint passphrase").fill(phrase);
  const ready = page.waitForEvent("download");
  await page.getByText("Download encrypted checkpoint").click();
  const path = await (await ready).path();
  await page.getByLabel("Checkpoint passphrase").fill(phrase);
  await page.getByLabel("Verify saved checkpoint").setInputFiles(path);
  await page.getByLabel("Type REPLACE").fill("REPLACE");
  page.once("dialog", (d) => d.accept());
  await page.getByText("Confirm full replacement").click();
  await expect(page.getByText("Replacement verified")).toBeVisible();
  expect(await records(page)).toEqual([finance]);
  await page.getByLabel("Transfer passphrase").fill(phrase);
  await page.getByLabel("Open transfer").setInputFiles(path);
  await includeReviewed(page);
  page.once("dialog", (d) => d.accept());
  await page.getByText("Confirm merge").click();
  await expect(page.getByText("Merged successfully")).toBeVisible();
  expect(await records(page)).toEqual(expect.arrayContaining([finance, note]));
});

test("empty device, private comparison and repeated import after local deletion", async ({
  page,
}) => {
  test.setTimeout(60000);
  page.on("dialog", (d) => d.accept());
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/app");
  await page.getByText("Start here", { exact: true }).click();
  await expect(page.getByRole("dialog").getByLabel("Title")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByText("Import an encrypted backup").click();
  await page.getByLabel("Remember deletions").check();
  const local = {
    ...note,
    v: { ...note.v, body: "private laptop paragraph", title: "Local version" },
  };
  await records(page, [local, finance]);
  await page.reload();
  await expect(page.getByText("note (1)", { exact: true })).toBeVisible();
  await open(page, [note], true);
  await expect(
    page.getByText("Changed fields", { exact: false }),
  ).toBeVisible();
  await expect(page.getByText(local.v.body)).toHaveCount(0);
  await page.getByText("Reveal changed values").click();
  await expect(
    page.locator(".field-review").getByText(local.v.body).first(),
  ).toBeVisible();
  await expect(
    page.locator(".field-review").getByText(note.v.body).first(),
  ).toBeVisible();
  await expect(page.getByLabel("Use incoming note")).not.toBeChecked();
  await page.getByText("Discard transfer").click();
  await page.goto("/app/vault");
  await page.getByText("Delete", { exact: true }).click();
  await expect.poll(() => records(page)).toEqual([finance]);
  const history = await page.evaluate(() =>
    localStorage.getItem("will.deletionHistory"),
  );
  expect(history).toContain(note.id);
  expect(history).not.toContain(local.v.title);
  await page.goto("/app/settings#transfer");
  await page.getByText("finance (1)", { exact: true }).waitFor();
  for (let i = 0; i < 2; i++) {
    await open(page, [note], true);
    await expect(
      page.getByLabel("Restore previously deleted note"),
    ).not.toBeChecked();
    await expect(page.getByText("Confirm merge")).toBeDisabled();
    if (!i) {
      await page.getByLabel("Replace the entire").check();
      await expect(page.getByText(/Approve each previously/)).toBeVisible();
      await page.getByText("Discard transfer").click();
    }
  }
  await page.getByLabel("Restore previously deleted note").check();
  await page.getByText("Confirm merge").click();
  await page.getByText("Merged successfully").waitFor();
  await open(page, [note], true);
  await expect(page.getByText("Confirm merge")).toBeDisabled();
  expect(await records(page)).toEqual(expect.arrayContaining([finance, note]));
  await page.getByText("Discard transfer").click();
  await page.getByLabel("Remember deletions").uncheck();
  expect(
    await page.evaluate(() => localStorage.getItem("will.deletionHistory")),
  ).toBe("");
});

test("note fields combine explicitly and uncertain incoming rows can be left out", async ({
  page,
}) => {
  const older = make("note", {
    title: "Laptop heading",
    body: "Laptop body",
    folder: "Local folder",
  });
  const other = {
    ...older,
    v: {
      ...older.v,
      title: "Phone heading",
      body: "Phone body",
      folder: "Other folder",
    },
  };
  const missing = make("note", {
    title: "Unconfirmed origin",
    body: "Do not import",
  });
  await records(page, [older, finance]);
  await open(page, [other, missing], true);
  await page.getByText("Reveal changed values").click();
  const result = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Resulting note" }) })
    .last();
  await expect(result).toContainText("Laptop heading");
  await expect(result).toContainText("Laptop body");
  await page.getByLabel("Use backup body").check();
  await expect(result).toContainText("Phone body");
  if (process.env.V34_EVIDENCE)
    await result.screenshot({ path: process.env.V34_EVIDENCE + "/result.png" });
  await expect(result).toContainText("Laptop heading");
  await page.getByLabel("Use backup title").check();
  await expect(result).toContainText("Phone heading");
  await page.getByLabel("Use backup title").uncheck();
  await page.getByText(/deletion history uncertain/).click();
  await page.getByLabel(/Include note/).check();
  await page.getByLabel(/Include note/).uncheck();
  await page.setViewportSize({ width: 320, height: 650 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  expect(await records(page)).toHaveLength(2);
  page.once("dialog", (d) => d.accept());
  await page.getByText("Confirm merge").click();
  await page.getByText("Merged successfully").waitFor();
  const rows = await records(page);
  expect(rows).toHaveLength(2);
  expect(rows.find((r) => r.id === older.id)?.v).toEqual({
    ...older.v,
    body: "Phone body",
  });
  expect(rows).toContainEqual(finance);
  await open(page, [other], true);
  await expect(page.getByText("Confirm merge")).toBeDisabled();
});
test("expired and disabled deletion history trigger a review before inclusion", async ({
  page,
}) => {
  for (const tracking of [
    "",
    JSON.stringify([
      { id: note.id, kind: "note", at: Date.now() - 91 * 86400000 },
    ]),
  ]) {
    await page.evaluate(
      (t) => localStorage.setItem("will.deletionHistory", t),
      tracking,
    );
    await page.goto("/app/settings#transfer");
    await open(page, [note], true);
    await expect(page.getByText(/deletion history uncertain/)).toBeVisible();
    await expect(page.getByText("Confirm merge")).toBeDisabled();
    await includeReviewed(page);
    const warning = page.waitForEvent("dialog").then(async (d) => {
      const message = d.message();
      await d.dismiss();
      return message;
    });
    await page.getByText("Confirm merge").click();
    expect(await warning).toContain("uncertain deletion history");
    expect(await records(page)).toHaveLength(0);
    await page.getByText("Discard transfer").click();
  }
});

test("merge decisions survive a mode switch, never pre-approve a replacement or another file", async ({
  page,
}) => {
  const other = make("note", { title: "Hidden", body: "file body" });
  const incoming = {
    ...note,
    v: { ...note.v, title: "Backup title", body: "Other" },
  };
  await records(page, [note]);
  await open(page, [incoming, other, finance], true);
  const mode = page.getByLabel("Replace the entire");
  await page.getByText(/deletion history uncertain/).click();
  const include = page.getByLabel(/Include note/);
  await expect(include).not.toBeChecked();
  await expect(page.getByText("Confirm merge")).toBeDisabled();
  await include.check();
  await include.uncheck();
  await page.getByLabel(/Include finance/).check();
  await page.getByText("Reveal changed values").click();
  await page.getByLabel("Use backup body").check();
  await page.getByText("Review result", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Resulting note" }),
  ).toBeFocused();
  await mode.check();
  await expect(include).toBeChecked();
  await expect(page.getByText("Confirm full replacement")).toBeDisabled();
  await mode.uncheck();
  await expect(include).not.toBeChecked();
  await expect(page.getByLabel(/Include finance/)).toBeChecked();
  await expect(page.getByText(/Combining note/)).toBeVisible();
  await expect(
    page.getByText(/Planned changes · 1 additions · 1 updates/),
  ).toBeVisible();
  await page.getByText("Discard transfer").click();
  await open(page, [incoming, other, finance], true);
  await expect(page.getByText("Confirm merge")).toBeDisabled();
  expect(await records(page)).toEqual([note]);
});
test("a missing note blocks revision import and expiring evidence stops the reviewed transaction", async ({
  page,
}) => {
  const now = Date.now();
  await page.clock.setFixedTime(new Date(now));
  await page.evaluate(
    ({ id, now }) =>
      localStorage.setItem(
        "will.deletionHistory",
        JSON.stringify([{ id, kind: "note", at: now - 90 * 86400000 + 1000 }]),
      ),
    { id: note.id, now },
  );
  await page.goto("/app/settings#transfer");
  await open(page, [note, revision], true);
  await page.getByText(/deletion history uncertain/).click();
  await page.getByLabel(/Include revision/).check();
  await expect(page.getByText(/A linked note is missing/)).toBeVisible();
  await expect(page.getByText("Confirm merge")).toBeDisabled();
  const restore = page.getByLabel("Restore previously deleted note");
  await restore.check();
  const mode = page.getByLabel("Replace the entire");
  await mode.check();
  await expect(restore).not.toBeChecked();
  await mode.uncheck();
  await expect(restore).toBeChecked();
  await page.clock.setFixedTime(new Date(now + 1001));
  page.once("dialog", (d) => d.accept());
  await page.getByText("Confirm merge").click();
  await expect(page.getByText(/Records changed/)).toBeVisible();
  expect(await records(page)).toHaveLength(0);
});
