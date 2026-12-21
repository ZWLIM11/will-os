import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { seal, unseal } from "../src/database/crypto";
import { readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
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
            tx = db.transaction("rows", rows.length ? "readwrite" : "readonly"),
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
for (const zh of [false, true]) {
  test(
    "receiver settings stay local after reviewed merge · " +
      (zh ? "中文" : "English"),
    async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await page.evaluate((zh) => {
        localStorage.setItem("will.zone", "UTC");
        localStorage.setItem("will.privacy", String(!zh));
        localStorage.setItem("will.language", zh ? "中文" : "English");
        localStorage.setItem("will.backupDays", "14");
      }, zh);
      await page.reload();
      await page.getByText("Merge from another device").click();
      const row = make("finance", {
        title: "Synthetic private title",
        type: "Expense",
        amount: "231.47",
      });
      const saved = make("journal", {
        title: "Archived text",
        sourceIds: note.id,
        sourceTimes: note.updated,
      });
      const rows = zh ? [row, saved] : [row];
      const readPrefs = () =>
        page.evaluate(() =>
          [
            "zone",
            "privacy",
            "language",
            "backupDays",
            "reminderDays",
            "drafts",
            "motion",
            "deletionHistory",
          ].map((k) => localStorage.getItem("will." + k)),
        );
      const before = await readPrefs();
      await open(page, rows, zh);
      const summary = page.getByText(
        zh ? "检查此浏览器" : "Check this browser",
        { exact: true },
      );
      await expect(
        page.getByText(/0 records selected|尚未选择记录/),
      ).toBeVisible();
      await expect(summary).toHaveCount(0);
      await includeReviewed(page);
      if (zh)
        await expect(
          page.getByText(/Some journal sources are missing/),
        ).toBeVisible();
      page.once("dialog", (d) => d.accept());
      await page.getByText("Confirm merge").click();
      await expect(summary).toBeFocused();
      await page.setViewportSize({ width: 320, height: 640 });
      await page.addStyleTag({ content: "html{font-size:200% !important}" });
      await summary.press("Enter");
      const check = page.locator("#transfer .receiver-review");
      await expect(check).toHaveAttribute("lang", zh ? "zh-Hans" : "en");
      expect(
        await check.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      ).toBe(true);
      await expect(check).not.toContainText(
        /Synthetic private title|231\.47|Archived text/,
      );
      expect(await check.ariaSnapshot()).not.toMatch(
        /Synthetic private title|231\.47|Archived text/,
      );
      for (const display of [true, false]) {
        const trigger = check.getByRole("button", {
          name: display
            ? zh
              ? "检查显示设置"
              : "Review display settings"
            : zh
              ? "检查提醒设置"
              : "Review reminders",
        });
        await trigger.press("Enter");
        const d = page.getByRole("dialog");
        await expect(d).toBeVisible();
        await expect(d).toHaveAccessibleName(await trigger.innerText());
        expect(
          (
            await new AxeBuilder({ page })
              .include(".receiver-review dialog")
              .analyze()
          ).violations.map((v) => v.id),
        ).toEqual([]);
        if (display) {
          await expect(d.getByLabel(zh ? "时区" : "Time zone")).toHaveValue(
            "UTC",
          );
          await expect(
            d.getByLabel(zh ? "隐私模式" : "Privacy mode"),
          ).toBeChecked({ checked: !zh });
          await expect(
            d.getByLabel(zh ? "减少动态效果" : "Reduce motion"),
          ).toBeVisible();
        } else {
          await expect(
            d.getByLabel(zh ? "任务和截止日期" : "Tasks and deadlines"),
          ).toBeChecked();
          await expect(
            d.getByLabel(zh ? "备份提醒通知" : "Backup warnings"),
          ).toBeChecked();
          await expect(
            d.getByLabel(zh ? /备份提醒间隔/ : /Remind me to back up/),
          ).toHaveValue("14");
        }
        expect(
          await d.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        ).toBe(true);
        await page.keyboard.press("Escape");
        await expect(trigger).toBeFocused();
      }
      expect(await readPrefs()).toEqual(before);
      expect(await records(page)).toEqual(expect.arrayContaining(rows));
      await check
        .getByRole("button", {
          name: zh ? "检查显示设置" : "Review display settings",
        })
        .click();
      await page
        .getByRole("dialog")
        .getByLabel(zh ? "时区" : "Time zone")
        .selectOption("Asia/Kuala_Lumpur");
      await page.keyboard.press("Escape");
      expect(await readPrefs()).toEqual([
        "Asia/Kuala_Lumpur",
        ...before.slice(1),
      ]);
      await open(page, rows, zh);
      await expect(page.getByText("Confirm merge")).toBeDisabled();
      await expect(summary).toHaveCount(0);
    },
  );
}
test("ordinary full export restores linked records after source closure", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(60000);
  const linked = make("note", { title: "行程 Trip", body: "路线 Route" });
  const task = make("agenda", { status: "Open", title: "Check receipts" });
  const photo = make("photo", {
    file: await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 2;
      canvas.getContext("2d")!.fillRect(0, 0, 1, 2);
      return canvas.toDataURL("image/png");
    }),
  });
  const expected = await records(page, [
    linked,
    task,
    photo,
    make("inventory", { photo: photo.id }),
    make("revision", { source: linked.id, body: "旧路线 Previous route" }),
    make("finance", { title: "午餐 Lunch", type: "Expense", amount: "12.50" }),
    make("journal", {
      title: "Saved source text",
      sourceIds: [linked.id, task.id].join(","),
      sourceTimes: [linked.updated, task.updated].join(","),
    }),
    make("journal", {
      type: "Saved report",
      title: "Weekly totals",
      date: "2026-12-12",
    }),
  ]);
  await page.evaluate(() => {
    localStorage.setItem("will.zone", "UTC");
    localStorage.setItem("will.privacy", "false");
    localStorage.setItem("will.drafts", "true");
    localStorage.setItem(
      "will.deletionHistory",
      JSON.stringify([
        { id: crypto.randomUUID(), kind: "agenda", at: Date.now() },
      ]),
    );
    sessionStorage.setItem(
      "will.capture.draft",
      JSON.stringify({
        type: "Task",
        form: {
          title: "Unsaved local example",
          body: "",
          amount: "",
          date: "2026-12-14",
        },
      }),
    );
  });
  await page.reload();
  await expect(page.getByText("journal (2)", { exact: true })).toBeVisible();
  await expect(page.getByText(/Full workspace · 36 of 36/)).toBeVisible();
  const pass = crypto.randomUUID();
  await page.getByLabel("Backup passphrase").fill(pass);
  const start = Date.now();
  const download = page.waitForEvent("download");
  await page.getByText("Export encrypted backup", { exact: true }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("backup.will");
  const buffer = await readFile(await file.path());
  const end = Date.now();
  expect(
    await page.evaluate(
      () =>
        !!localStorage.getItem("will.fullEvidence") &&
        !!sessionStorage.getItem("will.capture.draft"),
    ),
  ).toBe(true);
  await page.context().close();
  expect(page.isClosed()).toBe(true);
  const image = await unseal(new Blob([Uint8Array.from(buffer)]), pass);
  if (image.version !== 2) throw Error("Expected ordinary v2 file");
  expect(Date.parse(image.created)).toBeGreaterThanOrEqual(start);
  expect(Date.parse(image.created)).toBeLessThanOrEqual(end);
  expect(image.coverage.slice().sort()).toEqual([...kinds].sort());
  expect(
    isDeepStrictEqual(
      image.rows.sort((a, b) => (a.id < b.id ? -1 : 1)),
      expected,
    ),
  ).toBe(true);

  const receiver = await browser.newContext({ baseURL });
  try {
    const clean = await receiver.newPage();
    await clean.goto("/app/settings#transfer");
    const transfer = clean.locator("#transfer");
    const password = transfer.getByLabel("Transfer passphrase");
    const pick = transfer.getByLabel("Open transfer");
    const confirm = transfer.getByText("Confirm merge");
    const selectFile = async (bytes = buffer, phrase = pass) => {
      await password.fill(phrase);
      await pick.setInputFiles({
        name: "ordinary.will",
        mimeType: "application/octet-stream",
        buffer: bytes,
      });
      await expect
        .poll(() =>
          transfer
            .locator('input[type="password"]')
            .evaluateAll((inputs) =>
              inputs.every((i) => !(i as HTMLInputElement).value),
            ),
        )
        .toBe(true);
    };
    await expect(transfer.getByText(/No backup selected/)).toBeVisible();
    expect(await records(clean)).toHaveLength(0);
    const writes = await clean.evaluateHandle(() => {
      const counts = { writes: 0 };
      for (const method of ["put", "add", "delete", "clear"] as const) {
        const original = IDBObjectStore.prototype[method];
        Object.defineProperty(IDBObjectStore.prototype, method, {
          configurable: true,
          writable: true,
          value(this: IDBObjectStore, ...args: unknown[]) {
            if (this.name === "rows") counts.writes++;
            return Reflect.apply(original, this, args);
          },
        });
      }
      return counts;
    });
    await password.fill(pass);
    await pick.dispatchEvent("cancel");
    expect((await password.inputValue()).length).toBe(0);
    expect(await records(clean)).toHaveLength(0);
    for (const bad of ["truncated", "wrong"]) {
      if (bad === "truncated") await selectFile(buffer.subarray(0, -1));
      else await selectFile(buffer, crypto.randomUUID());
      await expect(transfer.getByText(/Cannot verify this file/)).toBeVisible();
      expect(await records(clean)).toHaveLength(0);
    }
    await selectFile();
    await expect(
      transfer.getByText(/Other full file checked separately/),
    ).toBeVisible();
    const stamp = await clean.evaluate(
      (created) =>
        new Date(created).toLocaleString("en-GB", {
          dateStyle: "medium",
          timeStyle: "medium",
          timeZone: "Asia/Kuala_Lumpur",
        }),
      image.created,
    );
    await expect(transfer).toContainText(stamp);
    await transfer.getByText("What this backup leaves out").click();
    await expect(transfer.getByText(/Excluded categories/)).toContainText(
      "None",
    );
    await expect(
      transfer.getByText(/Settings, deletion history/),
    ).toBeVisible();
    await expect(transfer.getByText(/Hosted gallery/)).toBeVisible();
    await expect(transfer.getByText("All categories included")).toBeVisible();
    await transfer.getByText(/deletion history uncertain/).click();
    const checks = transfer.locator(".queue-review input");
    await expect(checks).toHaveCount(expected.length);
    await expect(transfer.locator(".queue-review input:checked")).toHaveCount(
      0,
    );
    await expect(confirm).toBeDisabled();
    await transfer.getByLabel(/Include revision/).check();
    await expect(transfer.getByText(/A linked note is missing/)).toBeVisible();
    await expect(confirm).toBeDisabled();
    await transfer.getByText(/Include all reviewed items/).click();
    await expect(transfer.getByText(/8 additions/)).toBeVisible();
    await expect(transfer.getByRole("alert")).toHaveCount(0);
    await expect(transfer).not.toContainText(linked.v.title);
    expect(await writes.evaluate((x) => x.writes)).toBe(0);
    expect(await records(clean)).toHaveLength(0);
    clean.once("dialog", (d) => d.accept());
    await confirm.click();
    await expect(
      transfer.getByText(/Merged successfully.*Verified 8 records/),
    ).toBeVisible();
    expect(await writes.evaluate((x) => x.writes)).toBe(expected.length);
    await clean.close();
    const reopened = await receiver.newPage();
    await reopened.goto("/app/settings#transfer");
    await expect(
      reopened.getByText("journal (2)", { exact: true }),
    ).toBeVisible();
    const restored = await records(reopened);
    expect(isDeepStrictEqual(restored, expected)).toBe(true);
    const bytes = (row: Row) => Buffer.from(row.v.file.split(",")[1], "base64");
    expect(
      bytes(restored.find((r) => r.id === photo.id)!).equals(bytes(photo)),
    ).toBe(true);
    expect(
      await reopened.evaluate(() => ({
        sourceKeys: [
          "zone",
          "privacy",
          "drafts",
          "deletionHistory",
          "fullEvidence",
          "matchedFull",
        ].filter((k) => localStorage.getItem("will." + k) !== null),
        draft: !!sessionStorage.getItem("will.capture.draft"),
        localCheck: localStorage
          .getItem("will.otherVerification")
          ?.startsWith("Other full file"),
        imported: !!localStorage.getItem("will.recovered"),
      })),
    ).toEqual({
      sourceKeys: [],
      draft: false,
      localCheck: true,
      imported: true,
    });
    await reopened.getByLabel("Transfer passphrase").fill(pass);
    await reopened.getByLabel("Open transfer").setInputFiles({
      name: "repeat.will",
      mimeType: "application/octet-stream",
      buffer,
    });
    await expect(
      reopened.getByText(/Latest full export verified/),
    ).toBeVisible();
    await expect(reopened.getByText("Confirm merge")).toBeDisabled();
    expect(isDeepStrictEqual(await records(reopened), expected)).toBe(true);
  } finally {
    await receiver.close();
  }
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
