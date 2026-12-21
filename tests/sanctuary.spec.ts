import { test, expect, type Page } from "@playwright/test";
import { seal } from "../src/database/crypto";
import { kinds, type Row } from "../src/database/store";
import { describe } from "../src/modules/backupStatus";
const phrase = "synthetic regression sample";
const now = new Date().toISOString();
const note: Row = {
  id: crypto.randomUUID(),
  updated: now,
  kind: "note",
  v: {
    title: "Sensitive title",
    date: now.slice(0, 10),
    body: "First paragraph",
  },
};
const pdf: Row = {
  ...note,
  id: crypto.randomUUID(),
  kind: "document",
  v: {
    title: "Paper",
    date: note.v.date,
    file: "data:application/pdf;base64,JVBERi0=",
  },
};
async function populate(p: Page, rows: Row[], age = 0) {
  const source = [pdf, note];
  const file = await seal(source, phrase, [...kinds]);
  const info = await describe(
    file,
    source,
    new Date(Date.now() - age * 86400000).toISOString(),
  );
  await p.goto("/app");
  await p.getByText("This browser has no local records").waitFor();
  await p.evaluate(
    ({ rows, info }) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("will-local-demo");
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction("rows", "readwrite");
          for (const row of rows) tx.objectStore("rows").put(row);
          tx.oncomplete = () => {
            db.close();
            localStorage.setItem("will.fullEvidence", JSON.stringify(info));
            resolve();
          };
          tx.onabort = () => reject(Error("Fixture write"));
        };
      }),
    { rows, info },
  );
  await p.goto("/app/settings#transfer");
  await expect(
    p.getByText("Download requested · file unchecked"),
  ).toBeVisible();
  return {
    name: "fixture.will",
    mimeType: "application/octet-stream",
    buffer: Buffer.from(await file.arrayBuffer()),
  };
}
async function check(page: Page, file: Awaited<ReturnType<typeof populate>>) {
  await page.getByLabel("Transfer passphrase").fill(phrase);
  await page.getByLabel("Open transfer").setInputFiles(file);
}
for (const kind of ["note", "document", "equal"]) {
  test("fresh comparison and read-only preview · " + kind, async ({ page }) => {
    const rows = [structuredClone(note), structuredClone(pdf)];
    if (kind === "note") rows[0].v.body = "Other paragraph";
    if (kind === "document")
      rows[1].v.file = "data:application/pdf;base64,JVBERi0x";
    const file = await populate(page, rows);
    await page.evaluate(() => {
      for (const method of ["add", "put", "clear", "delete"] as const) {
        Object.defineProperty(IDBObjectStore.prototype, method, {
          value() {
            throw Error("Preview attempted a write");
          },
        });
      }
    });
    await check(page, file);
    const title =
      kind === "equal"
        ? "File checked · records matched"
        : "Local records differ from the export";
    await expect(page.getByText(title, { exact: true })).toBeVisible();
    await expect(
      page.getByText(/File opened. No records changed/),
    ).toBeVisible();
    await expect(page.locator("#transfer-result")).toContainText(
      kind === "equal"
        ? "All backed-up categories matched"
        : "1 record differs.",
    );
    await expect(page.locator("#transfer-result")).not.toContainText(
      note.v.title,
    );
    await expect(page.getByText("No restore test recorded here")).toBeVisible();
    await expect(
      page.getByText("Last successful import").locator(".."),
    ).toContainText("Not recorded");
    expect(
      await page.evaluate(() => localStorage.getItem("will.recovered")),
    ).toBeNull();
    await page.getByText("Discard transfer").click();
    await page
      .getByRole("link", { name: "Overview", exact: true })
      .first()
      .click();
    await expect(page.getByText(title, { exact: true })).toBeVisible();
    await page.getByText("Backup history", { exact: true }).click();
    await expect(page.getByText("Next reminder · every 30 days")).toBeVisible();
    if (kind === "equal") {
      await page.setViewportSize({ width: 390, height: 844 });
      const summary = page.locator(".compact-status summary");
      await expect(summary).toContainText("File reopened");
      await summary.focus();
      await page.keyboard.press("Enter");
      await expect(
        page.getByText("No restore test recorded here"),
      ).toBeVisible();
      await page.getByText("View recovery details").click();
      await expect(page.locator("#recovery")).toBeFocused();
      await page.goto("/app");
      await page.setViewportSize({ width: 1440, height: 900 });
    }
    await page.reload();
    await expect(page.getByText("Current contents unconfirmed")).toBeVisible();
    await expect(page.getByText(/File reopened/)).toBeVisible();
    await page.getByText("Compare with file").click();
    await expect(page.locator("#transfer")).toBeFocused();
    await expect(page.getByLabel("Transfer passphrase")).toBeVisible();
  });
}
test("expired exact check, due date and updated export deep link", async ({
  page,
}) => {
  const f = await populate(page, [note, pdf], 31);
  await check(page, f);
  await expect(
    page.getByText("Backup reminder due", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Exact file reopened").locator(".."),
  ).toContainText("Asia/Kuala_Lumpur");
  await page.getByText("Create full backup").click();
  await expect(page.locator("#export")).toBeFocused();
});
test("blocked index read and invalid evidence never imply empty", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (location.search === "?blocked")
      IDBObjectStore.prototype.count = () => {
        throw Error("blocked");
      };
    else localStorage.setItem("will.fullEvidence", "malformed");
  });
  for (const url of ["/app?blocked", "/app"]) {
    await page.goto(url);
    await expect(page.getByText("Backup status unavailable")).toBeVisible();
    await expect(page.getByText("Start here", { exact: true })).toHaveCount(0);
    await page.getByText("Review recovery").click();
    await expect(page.locator("#recovery")).toBeFocused();
  }
});
test("empty device guidance, permissions and keyboard reflow across themes", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/app");
  await page.getByText("Lost a device?").click();
  await expect(page.locator("#devices")).toBeFocused();
  await page.goto("/app");
  await page.getByText("Start here", { exact: true }).click();
  await page
    .getByRole("dialog")
    .getByLabel("Title")
    .fill("Private example 私密记录".repeat(5));
  await page.getByRole("button", { name: "Save task" }).click();
  await page.getByText("Task saved.").waitFor();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Private task", { exact: true })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Private example");
  expect(await page.locator("body").ariaSnapshot()).not.toContain(
    "Private example",
  );
  await page.getByRole("button", { name: "Show previews" }).click();
  await expect(page.getByText(/Private example/)).toBeVisible();
  for (const [width, theme] of [
    [320, "Obsidian"],
    [390, "Ivory"],
    [768, "Silver"],
    [1440, "System"],
  ] as const) {
    await page.setViewportSize({ width, height: 740 });
    await page.evaluate(
      (theme) => localStorage.setItem("will.theme", theme),
      theme,
    );
    await page.reload();
    await page.getByText("Create full backup").waitFor();
    await page.addStyleTag({ content: "html{font-size: 200% !important}" });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByText("Create full backup").click();
    await expect(page.locator("#export")).toBeFocused();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.goto("/app");
  }
});

test("a peer deletion during the file hash cannot certify a stale preview", async ({
  page,
  context,
}) => {
  const file = await populate(page, [note, pdf]);
  const peer = await context.newPage();
  await peer.goto("/app/vault");
  await peer.getByText("Delete", { exact: true }).first().waitFor();
  await page.evaluate((size) => {
    const hash = crypto.subtle.digest.bind(crypto.subtle);
    crypto.subtle.digest = async (algorithm, bytes) => {
      if (bytes.byteLength === size) {
        await new Promise<void>((resolve) => {
          window.addEventListener("finish-check", () => resolve(), {
            once: true,
          });
          document.body.dataset.check = "waiting";
        });
      }
      return hash(algorithm, bytes);
    };
  }, file.buffer.byteLength);
  await check(page, file);
  await expect(page.locator("body")).toHaveAttribute("data-check", "waiting");
  await expect(page.getByText("Checking this browser…")).toBeVisible();
  peer.once("dialog", (d) => d.accept());
  await peer.getByText("Delete", { exact: true }).first().click();
  await expect(page.getByText("note (0)", { exact: true })).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event("finish-check")));
  await expect(
    page.getByText("Local records differ from the export"),
  ).toBeVisible();
  await expect(page.getByText("File checked · records matched")).toHaveCount(0);
  await expect(
    page.getByText("Exact file reopened").locator(".."),
  ).toContainText("Asia/Kuala_Lumpur");
  await expect(page.locator("#transfer-result")).toContainText(
    "Records changed. Compare again.",
  );
  await page.getByText("Create updated backup").click();
  await expect(page.locator("#export")).toBeFocused();
});
test("legacy evidence, alerts off and denied preferences preserve browser facts", async ({
  page,
}) => {
  await page.goto("/app");
  await page.evaluate(() => {
    localStorage.setItem("will.fullBackup", new Date().toISOString());
    localStorage.setItem("will.backupAlerts", "false");
  });
  await page.reload();
  await expect(page.getByText("Current contents unconfirmed")).toBeVisible();
  await page.getByRole("button", { name: /Notifications/ }).click();
  await expect(
    page.getByRole("dialog").getByText("All caught up."),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.addInitScript(() => {
    const get = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key === "will.fullEvidence")
        throw new DOMException("Unavailable", "SecurityError");
      return get.call(this, key);
    };
  });
  await page.reload();
  await expect(page.getByText("Backup status unavailable")).toBeVisible();
  await expect(page.getByText("Start here", { exact: true })).toHaveCount(0);
});
test("a pending read waits without claiming this device is empty", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = IDBObjectStore.prototype.count;
    IDBObjectStore.prototype.count = function (...args) {
      const request = original.apply(this, args);
      if (this.name === "rows")
        request.addEventListener(
          "success",
          (e) => e.stopImmediatePropagation(),
          { once: true },
        );
      return request;
    };
  });
  await page.goto("/app");
  await expect(page.getByText("Checking this browser…")).toBeVisible();
  await expect(page.getByText("Start here", { exact: true })).toHaveCount(0);
});

test("denied storage estimates and full preferences never certify a file", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (
        key === "will.matchedFull" ||
        (key === "will.fullEvidence" && !location.pathname.endsWith("/app"))
      )
        throw new DOMException("Full", "QuotaExceededError");
      return write.call(this, key, value);
    };
    navigator.storage.estimate = async () => {
      throw new Error("Unavailable");
    };
    navigator.storage.persist = async () => {
      throw new Error("Unavailable");
    };
  });
  const file = await populate(page, [note, pdf]);
  await check(page, file);
  await expect(
    page.getByText(/Could not record the verification/),
  ).toBeVisible();
  await expect(
    page.getByText("Download requested · file unchecked"),
  ).toBeVisible();
  await page.getByText("Discard transfer").click();
  await page.getByText("Request persistent storage").click();
  await expect(page.getByText("Persistence unavailable")).toBeVisible();
  const baseline = await page.evaluate(() =>
    localStorage.getItem("will.fullEvidence"),
  );
  await page.getByLabel("Backup passphrase").fill(phrase);
  await page.getByText("Export encrypted backup").click();
  await expect(page.getByText(/Status could not be stored/)).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("will.fullEvidence")),
  ).toEqual(baseline);
  expect(
    await page.evaluate(() => localStorage.getItem("will.matchedFull")),
  ).toBeNull();
  expect(errors).toEqual([]);
});
test("a peer export replaces a matching baseline without a reload", async ({
  page,
  context,
}) => {
  const file = await populate(page, [note, pdf]);
  await check(page, file);
  await expect(page.getByText("File checked · records matched")).toBeVisible();
  const peer = await context.newPage();
  await peer.goto("/app/settings#export");
  await peer.getByLabel("Backup passphrase").fill(phrase);
  await peer.getByText("Export encrypted backup").click();
  await expect(
    page.getByText("Download requested · file unchecked"),
  ).toBeVisible();
  await expect(page.getByText("File checked · records matched")).toHaveCount(0);
  await page.getByText("Discard transfer").click();
  await check(page, file);
  await expect(page.getByText(/File opened. No records changed/)).toBeVisible();
  await expect(
    page.getByText("Download requested · file unchecked"),
  ).toBeVisible();
});
