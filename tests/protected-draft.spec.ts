import { test, expect, type Page } from "@playwright/test";
import { build } from "vite";
import { randomUUID } from "node:crypto";

declare global {
  interface Window {
    draftLab: typeof import("./protectedDraft");
  }
}
test("protected draft experiment · locked, stale, aborted and independent recovery paths", async ({
  browser,
}) => {
  test.setTimeout(60000);
  const buildResult = await build({
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: "silent",
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      write: false,
      lib: {
        entry: "tests/protectedDraft.ts",
        formats: ["iife"],
        name: "draftLab",
      },
    },
  });
  const bundle = Array.isArray(buildResult) ? buildResult[0] : buildResult;
  if (!("output" in bundle) || bundle.output[0].type !== "chunk")
    throw Error("Missing lab");
  const code = bundle.output[0].code;
  const traffic: string[] = [];
  async function loadLab(page: Page) {
    const url = "http://127.0.0.1:4299/";
    await page.route("**/*", (r) => {
      if (r.request().url() === url)
        return r.fulfill({
          contentType: "text/html",
          body: "<!doctype html><title>Disposable draft</title>",
        });
      traffic.push(r.request().method());
      return r.abort();
    });
    await page.goto(url);
    await page.addScriptTag({ content: code });
  }
  const source = await browser.newContext({ offline: true });
  const page = await source.newPage();
  const keys = { primary: randomUUID(), recovery: randomUUID() };
  const unlock = () =>
    page.evaluate((k) => window.draftLab.load("normal", k, 1), keys.primary);
  const edit = (revision: number, abort = false) =>
    page.evaluate(
      ({ keys, revision, abort }) =>
        window.draftLab.change(keys, {
          action: "edit",
          text: "Edited 已更新",
          revision,
          now: 2,
          abort,
        }),
      { keys, revision, abort },
    );
  await loadLab(page);
  expect(await page.evaluate((k) => window.draftLab.seed(k, 100), keys)).toBe(
    true,
  );
  const original = await unlock();
  if (original.state !== "visible") throw Error("Missing original");
  const first = await page.evaluate(() => window.draftLab.exportCiphertext());
  expect(await edit(1, true)).toBe(false);
  expect(await unlock()).toEqual(original);
  await expect(
    page.evaluate(async (k) => {
      const pending = window.draftLab.change(k, {
        action: "edit",
        text: "Interrupted",
        revision: 1,
        now: 2,
      });
      window.draftLab.lock();
      await pending;
    }, keys),
  ).rejects.toThrow(/Locked|Stale/);
  expect(await unlock()).toEqual(original);
  expect(await edit(1)).toBe(true);
  expect(await page.evaluate(() => window.draftLab.locked())).toBe(true);
  await expect(edit(1)).rejects.toThrow("Stale");
  const second = await unlock();
  const latest = await page.evaluate(() => window.draftLab.exportCiphertext());
  expect(second).toEqual({
    state: "visible",
    value: { ...original.value, text: "Edited 已更新", revision: 2 },
  });
  await expect(edit(1)).rejects.toThrow("Stale editor");
  expect(await unlock()).toEqual(second);
  await expect(
    page.evaluate(
      (k) =>
        window.draftLab.change(k, { action: "expire", revision: 2, now: 99 }),
      keys,
    ),
  ).rejects.toThrow("Active");
  expect(
    await page.evaluate(
      (k) => window.draftLab.load("offline", k, 100),
      keys.recovery,
    ),
  ).toEqual({ state: "expired", revision: 2 });
  await expect(
    page.evaluate(
      (k) =>
        window.draftLab.change(k, {
          action: "edit",
          text: "Too late",
          revision: 2,
          now: 101,
        }),
      keys,
    ),
  ).rejects.toThrow("Expired");
  expect(
    await page.evaluate(
      (k) =>
        window.draftLab.change(k, { action: "expire", revision: 2, now: 101 }),
      keys,
    ),
  ).toBe(true);
  expect(await unlock()).toEqual({ state: "discarded" });
  const { chunks, ...shape } = await page.evaluate(() =>
    window.draftLab.inspect(),
  );
  expect(shape).toEqual({
    stores: ["generations"],
    indexes: [],
    keys: [1, 2, 3, "active"],
    local: 0,
    session: 0,
    caches: [],
    names: ["test-vault-only"],
  });
  const values = [
    keys.primary,
    keys.recovery,
    original.value.id,
    original.value.language,
    original.value.title,
    original.value.originalDate,
    ...original.value.links,
    original.value.text,
    original.value.metadata.label,
    original.value.attachments[0].bytes,
    original.value.attachments[0].name,
    "Edited 已更新",
    "WILL-DRAFT-LAB-34",
  ];
  expect(
    values.some((value) => chunks.some((chunk) => chunk.includes(value))),
  ).toBe(false);
  await source.close();
  const updated = await browser.newContext({ offline: true });
  try {
    const other = await updated.newPage();
    await loadLab(other);
    const transfer = (file: typeof latest) =>
      other.evaluate(
        ({ file, secret }) => window.draftLab.importCiphertext(file, secret),
        { file, secret: keys.recovery },
      );
    expect(await transfer(latest)).toBe(true);
    expect(await transfer(first)).toBe(false);
    expect(
      await other.evaluate(
        (k) => window.draftLab.load("offline", k, 3),
        keys.recovery,
      ),
    ).toEqual(second);
  } finally {
    await updated.close();
  }
  const receiver = await browser.newContext({
    offline: true,
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  try {
    const phone = await receiver.newPage();
    await loadLab(phone);
    const restore = (secret: string, cut = false) =>
      phone.evaluate(
        ({ file, secret }) => window.draftLab.importCiphertext(file, secret),
        {
          file: cut ? { ...first, payload: first.payload.slice(0, -2) } : first,
          secret,
        },
      );
    await expect(restore(keys.primary)).rejects.toThrow();
    await expect(restore(keys.recovery, true)).rejects.toThrow();
    expect(await restore(keys.recovery)).toBe(true);
    const read = () =>
      phone.evaluate(
        (k) => window.draftLab.load("offline", k, 3),
        keys.recovery,
      );
    expect(await read()).toEqual(original);
    expect(
      await phone.evaluate(
        ({ latest, secret }) =>
          window.draftLab.importCiphertext(latest, secret),
        { latest, secret: keys.recovery },
      ),
    ).toBe(false);
    expect(
      await phone.evaluate(
        (k) =>
          window.draftLab.change(k, { action: "discard", revision: 1, now: 4 }),
        keys,
      ),
    ).toBe(true);
    expect(await read()).toEqual({ state: "discarded" });
    expect(await restore(keys.recovery)).toBe(false);
    expect(await read()).toEqual({ state: "discarded" });
    expect(traffic).toEqual([]);
  } finally {
    await receiver.close();
  }
});
