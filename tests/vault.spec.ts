import { deviceCheck } from "../scripts/device-check.mjs";
import { pathToFileURL } from "node:url";
import { test, expect, type Page } from "@playwright/test";
import { build } from "vite";
import { randomUUID } from "node:crypto";
declare global {
  interface Window {
    vaultFixture: typeof import("./vaultBrowser");
  }
}
test("disposable vault survives interrupted storage, locks peer tabs and transfers ciphertext to a fresh profile", async ({
  page,
  browser,
}) => {
  test.setTimeout(60000);
  const output = await build({
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: "silent",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      write: false,
      lib: {
        entry: "tests/vaultBrowser.ts",
        formats: ["iife"],
        name: "vaultFixture",
      },
    },
  });
  const bundle = Array.isArray(output) ? output[0] : output;
  if (!("output" in bundle) || bundle.output[0].type !== "chunk")
    throw Error("Missing fixture");
  const code = bundle.output[0].code;
  async function setup(p: Page, port: number) {
    const url = "http://127.0.0.1:" + port + "/";
    await p.route("**/*", (r) =>
      r.request().url() === url
        ? r.fulfill({
            contentType: "text/html",
            body: "<!doctype html><title>Isolated synthetic test</title>",
          })
        : r.abort(),
    );
    await p.goto(url);
    await p.addScriptTag({ content: code });
  }
  const normal = randomUUID(),
    offline = randomUUID(),
    next = randomUUID(),
    second = randomUUID();
  await setup(page, 4299);
  const peer = await page.context().newPage();
  await setup(peer, 4299);
  const phone = await browser.newPage({
    viewport: { width: 360, height: 760 },
    hasTouch: true,
  });
  try {
    await phone.clock.install();
    await setup(phone, 4298);
    expect(
      await page.evaluate(
        ([a, b]) => window.vaultFixture.create(a, b),
        [normal, offline],
      ),
    ).toBe(true);
    const read = (p: Page) =>
      p.evaluate((key) => window.vaultFixture.open("normal", key), normal);
    const source = await read(page);
    expect(await read(peer)).toEqual(source);
    await page.evaluate(() => window.vaultFixture.lock());
    await expect
      .poll(() => peer.evaluate(() => window.vaultFixture.locked()))
      .toBe(true);
    expect(await read(page)).toEqual(source);
    expect(
      await page.evaluate(
        ([a, b]) => window.vaultFixture.rotate(a, b, true),
        [next, second],
      ),
    ).toBe(false);
    expect(await read(page)).toEqual(source);
    await expect(
      page.evaluate(async (key) => {
        const pending = window.vaultFixture.open("normal", key);
        window.vaultFixture.lock();
        await pending;
      }, normal),
    ).rejects.toThrow("Lock changed");
    expect(await page.evaluate(() => window.vaultFixture.locked())).toBe(true);
    expect(await read(page)).toEqual(source);
    const encrypted = await page.evaluate(() =>
      window.vaultFixture.exportCiphertext(),
    );
    expect(Buffer.from(encrypted.payload).includes("Synthetic notebook")).toBe(
      false,
    );
    expect(
      await phone.evaluate(
        ([data, key]) => window.vaultFixture.importCiphertext(data, key),
        [encrypted, offline] as const,
      ),
    ).toBe(true);
    expect(
      await phone.evaluate(
        (key) => window.vaultFixture.open("offline", key),
        offline,
      ),
    ).toEqual(source);
    await phone.evaluate(() =>
      window.dispatchEvent(
        new PageTransitionEvent("pagehide", { persisted: true }),
      ),
    );
    expect(await phone.evaluate(() => window.vaultFixture.locked())).toBe(true);
    await expect(
      phone.evaluate((key) => window.vaultFixture.open("offline", key), normal),
    ).rejects.toThrow();
    expect(
      await phone.evaluate(
        (key) => window.vaultFixture.open("offline", key),
        offline,
      ),
    ).toEqual(source);
    await phone.clock.fastForward(301000);
    expect(await phone.evaluate(() => window.vaultFixture.locked())).toBe(true);
    expect(
      await phone.evaluate(
        ([data, key]) => window.vaultFixture.importCiphertext(data, key),
        [encrypted, offline] as const,
      ),
    ).toBe(false);
    expect(await read(peer)).toEqual(source);
    expect(
      await page.evaluate(
        ([a, b]) => window.vaultFixture.rotate(a, b, false),
        [next, second],
      ),
    ).toBe(true);
    await expect
      .poll(() => peer.evaluate(() => window.vaultFixture.locked()))
      .toBe(true);
    await expect(
      peer.evaluate(() =>
        window.vaultFixture.rotate(
          crypto.randomUUID(),
          crypto.randomUUID(),
          false,
        ),
      ),
    ).rejects.toThrow("Stale");
    await expect(read(page)).rejects.toThrow();
    // A prior independent copy is unaffected by rotation on the original computer.
    expect(
      await phone.evaluate(
        (key) => window.vaultFixture.open("offline", key),
        offline,
      ),
    ).toEqual(source);
    expect(
      await page.evaluate(
        (key) => window.vaultFixture.open("normal", key),
        next,
      ),
    ).toEqual(source);
    expect(
      await page.evaluate(async () => ({
        db: (await indexedDB.databases()).map((d) => d.name),
        local: localStorage.length,
        session: sessionStorage.length,
      })),
    ).toEqual({ db: ["test-vault-only"], local: 0, session: 0 });
  } finally {
    await phone.close();
    await peer.close();
  }
});

test("standalone device check verifies a large synthetic backup entirely offline", async ({
  page,
}, info) => {
  test.setTimeout(60000);
  const path = info.outputPath("device-check.html");
  await deviceCheck(path);
  const remote: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("file:")) remote.push(r.url());
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.name));
  await page.setViewportSize({ width: 360, height: 700 });
  await page.goto(pathToFileURL(path).href);
  await page.getByRole("button", { name: "Run offline check" }).click();
  const result = page.getByRole("status");
  await expect(result).toContainText("Passed · 1,001", { timeout: 35000 });
  expect(errors).toEqual([]);
  console.log((await result.innerText()).replaceAll("\n", " / "));
  expect(remote).toEqual([]);
  expect(
    await page.evaluate(async () =>
      (await indexedDB.databases()).filter((d) =>
        d.name?.startsWith("test-vault-bench-"),
      ),
    ),
  ).toEqual([]);
});

test("offline recovery reports incomplete cleanup without a second broadcast", async ({
  page,
}, info) => {
  const path = info.outputPath("blocked-cleanup.html");
  await deviceCheck(path);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.name));
  await page.addInitScript(() => {
    const remove = IDBFactory.prototype.deleteDatabase;
    IDBFactory.prototype.deleteDatabase = function (name) {
      const request = remove.call(this, name);
      if (!name.startsWith("test-vault-bench-")) return request;
      // Let the temporary database be deleted, but simulate a failed acknowledgement.
      const result = new EventTarget() as IDBOpenDBRequest;
      request.onsuccess = () =>
        result.onerror?.call(result, new Event("error"));
      return result;
    };
  });
  await page.goto(pathToFileURL(path).href);
  await page.getByRole("button", { name: "Run offline check" }).click();
  await expect(page.getByRole("status")).toContainText("Check incomplete.", {
    timeout: 20000,
  });
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(async () =>
      (await indexedDB.databases()).filter((d) =>
        d.name?.startsWith("test-vault-bench-"),
      ),
    ),
  ).toEqual([]);
});
