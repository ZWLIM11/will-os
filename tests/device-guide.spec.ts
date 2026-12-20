import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { seal } from "../src/database/crypto";
import { lossCheck } from "../scripts/loss-check.mjs";
import { pathToFileURL } from "node:url";
test.use({ reducedMotion: "reduce" });
test("device loss · five read-only walkthroughs, stacked controls and current inventory", async ({
  page,
}) => {
  test.setTimeout(70000);
  const calls: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET" || r.url().includes("/api/"))
      calls.push(r.method());
  });
  await page.addInitScript(() => {
    const write = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      if (this.name === "rows") throw Error("Unexpected write");
      return write.call(this, value, key);
    };
  });
  const guide = page.locator(".device-guide");
  for (const [i, width] of [320, 390, 768, 1440, 390].entries()) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/app");
    await page.evaluate(
      ({ i }) => {
        localStorage.setItem(
          "will.theme",
          ["Obsidian", "Ivory", "Silver", "System", "Ivory"][i],
        );
        localStorage.setItem("will.language", i === 4 ? "中文" : "English");
        if (i === 2)
          localStorage.setItem("will.fullBackup", new Date().toISOString());
      },
      { i },
    );
    await page.reload();
    await page.getByText("Lost a device?", { exact: true }).click();
    await expect(page.locator("#devices")).toBeFocused();
    await expect(guide).toContainText(
      i === 4 ? "没有已保存" : "no saved records",
    );
    if (i === 2) await expect(guide).toContainText("earlier export");
    await expect(guide).not.toContainText("You’re signed in");
    await guide.locator("summary").press("Enter");
    await expect(guide.locator("details p")).toBeVisible();
    if (width === 390 || width === 1440) {
      expect(
        (
          await new AxeBuilder({ page }).include(".device-guide").analyze()
        ).violations.map((v) => v.id),
      ).toEqual([]);
    }
    const dir = process.env.V34_EVIDENCE;
    if (dir)
      await guide.screenshot({
        path: dir + "/guide-" + width + (i === 4 ? "-zh" : "") + ".png",
        animations: "disabled",
      });
    await page.addStyleTag({ content: "html{font-size:200% !important}" });
    expect(
      await guide.evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
    ).toBe(true);
    await guide.locator('a[href$="#sessions"]').press("Enter");
    await expect(page.locator("#sessions")).toBeFocused();
    await guide.locator('a[href$="#transfer"]').press("Enter");
    await expect(page.locator("#transfer")).toBeFocused();
    await expect(page.getByText(/No backup selected/)).toBeVisible();
  }
  expect(calls).toEqual([]);
});
test("device loss · retry an unreadable local index without replacing records", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const count = IDBObjectStore.prototype.count;
    window.addEventListener("resume-index", () => {
      IDBObjectStore.prototype.count = count;
    });
    IDBObjectStore.prototype.count = function () {
      throw Error("blocked");
    };
  });
  await page.goto("/app/settings#devices");
  const guide = page.locator(".device-guide");
  await expect(guide).toContainText("Couldn’t read");
  await expect(guide).not.toContainText("no saved records");
  await page.evaluate(() => window.dispatchEvent(new Event("resume-index")));
  await guide.getByText("Try again").click();
  await expect(guide).toContainText("no saved records");
});
test("device loss · no file, cancel, failed preview and old partial file never import", async ({
  page,
}) => {
  await page.goto("/app/settings#transfer");
  const pass = crypto.randomUUID();
  const pick = page.getByLabel("Open transfer");
  const password = page.getByLabel("Transfer passphrase");
  await password.fill(pass);
  await pick.dispatchEvent("cancel");
  await expect(password).toHaveValue("");
  const data = await seal(
    [
      {
        id: crypto.randomUUID(),
        kind: "note",
        updated: "2024-01-01T00:00:00.000Z",
        v: {
          title: "Hidden synthetic title",
          body: "Synthetic",
          date: "2024-01-01",
        },
      },
    ],
    pass,
    ["note"],
  );
  for (const trial of [crypto.randomUUID(), pass]) {
    await password.fill(trial);
    await pick.setInputFiles({
      name: "test.will",
      mimeType: "application/octet-stream",
      buffer: Buffer.from(await data.arrayBuffer()),
    });
    if (trial !== pass)
      await expect(page.getByText(/Cannot verify this file/)).toBeVisible();
  }
  await expect(page.getByText(/Preview only. No records/)).toBeVisible();
  await page.getByText("What this backup leaves out").click();
  await expect(page.getByText(/Excluded categories/)).toContainText("finance");
  await expect(page.locator("#transfer")).not.toContainText(
    "Hidden synthetic title",
  );
  await page.getByText("Discard transfer").click();
  await page.goto("/app");
  await expect(
    page.getByText("This browser has no local records", { exact: true }),
  ).toBeVisible();
});
test("practice diagnostics · no script, missing channel and denied storage keep recovery untested", async ({
  browser,
}, info) => {
  const file = info.outputPath("diagnostic.html");
  await lossCheck(file);
  for (const mode of ["static", "no channel", "denied"]) {
    const p = await browser.newPage({
      offline: true,
      javaScriptEnabled: mode !== "static",
    });
    try {
      if (mode === "no channel")
        await p.addInitScript(() =>
          Object.defineProperty(window, "BroadcastChannel", {
            value: undefined,
          }),
        );
      if (mode === "denied")
        await p.addInitScript(() => {
          IDBFactory.prototype.open = () => {
            throw Error("blocked");
          };
        });
      await p.goto(pathToFileURL(file).href);
      await expect(p.getByText(/Viewer blocked/)).toBeVisible();
      if (mode !== "static") {
        await p.locator("#check").click();
        await expect(p.getByRole("status")).toContainText(
          mode === "denied" ? "Temporary storage unavailable" : "Blocked.",
        );
      }
      await expect(p.locator("#prepare")).toBeDisabled();
      await expect(p.locator("#restore")).toBeDisabled();
    } finally {
      await p.close();
    }
  }
});

test("a pending local read never promises an empty browser and a populated phone stays private", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/app");
  for (let i = 0; i < 2; i++) {
    await page.getByRole("button", { name: "Task", exact: true }).click();
    await page
      .getByRole("dialog")
      .getByLabel("Title")
      .fill("Synthetic hidden title " + i);
    await page.keyboard.press("Enter");
    await page.getByText("Task saved.").waitFor();
    await page.keyboard.press("Escape");
  }
  await page.addInitScript(() => {
    if (sessionStorage.getItem("read-again")) return;
    const original = IDBObjectStore.prototype.count;
    IDBObjectStore.prototype.count = function (...args) {
      const req = original.apply(this, args);
      if (this.name === "rows")
        req.addEventListener("success", (e) => e.stopImmediatePropagation(), {
          once: true,
        });
      return req;
    };
  });
  await page.goto("/app/settings#devices");
  const guide = page.locator(".device-guide");
  await expect(guide).toContainText("Checking this browser");
  await expect(guide).not.toContainText("no saved records");
  await page.evaluate(() => sessionStorage.setItem("read-again", "yes"));
  await page.reload();
  await expect(guide).toContainText("2 local records");
  await expect(guide).not.toContainText("Synthetic hidden title");
});
