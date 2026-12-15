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
    await phone.clock.fastForward(301000);
    expect(await phone.evaluate(() => window.vaultFixture.locked())).toBe(true);
    expect(
      await phone.evaluate(
        ([data, key]) => window.vaultFixture.importCiphertext(data, key),
        [encrypted, offline] as const,
      ),
    ).toBe(false);
    expect(
      await page.evaluate(
        ([a, b]) => window.vaultFixture.rotate(a, b, false),
        [next, second],
      ),
    ).toBe(true);
    await expect(read(page)).rejects.toThrow();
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
