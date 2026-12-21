import { test, expect, chromium, type Page } from "@playwright/test";
import { mkdtempDisposable, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { isDeepStrictEqual } from "node:util";
import { records, countWrites } from "./records";
import { ordinaryFixture } from "./ordinary-fixture";
import { unseal } from "../src/database/crypto";
import { kinds } from "../src/database/store";

test("ordinary file restores every category after a complete receiver browser restart", async ({
  page,
  baseURL,
}, info) => {
  test.setTimeout(120000);
  const workspace = await mkdtempDisposable(join(tmpdir(), "will-restart-"));
  try {
    const file = join(workspace.path, "ordinary.will");
    const pass = crypto.randomUUID();
    await page.goto("/app/settings");
    await page
      .getByText("This browser has no local records", { exact: true })
      .waitFor();
    const fixture = await ordinaryFixture(page);
    const expected = await records(page, fixture);
    expect(expected.length).toBe(fixture.length);
    await page.reload();
    await expect(page.getByText("agenda (2)", { exact: true })).toBeVisible();
    await page.getByLabel("Backup passphrase").fill(pass);
    const downloaded = page.waitForEvent("download");
    await page.getByText("Export encrypted backup", { exact: true }).click();
    await (await downloaded).saveAs(file);
    await page.context().close();
    expect(page.isClosed()).toBe(true);
    const archive = await unseal(
      new Blob([new Uint8Array(await readFile(file))]),
      pass,
    );
    if (archive.version !== 2) throw Error("Missing full coverage declaration");
    expect(new Set(archive.coverage)).toEqual(new Set(kinds));
    expect(
      isDeepStrictEqual(
        archive.rows.sort((a, b) => a.id.localeCompare(b.id)),
        expected,
      ),
    ).toBe(true);

    // Each launch owns a separate browser process. Only the disposable user data directory survives.
    async function withReceiver(check: (p: Page) => Promise<void>) {
      const context = await chromium.launchPersistentContext(
        join(workspace.path, "receiver"),
        {
          channel: info.project.use.channel,
          baseURL,
          headless: true,
          serviceWorkers: "block",
          viewport: { width: 390, height: 844 },
        },
      );
      try {
        const p = context.pages()[0] ?? (await context.newPage());
        await p.goto("/app/settings#transfer");
        await p.locator("#transfer").waitFor();
        await check(p);
      } finally {
        await context.close();
      }
    }
    async function inspect(p: Page) {
      await p.getByLabel("Transfer passphrase").fill(pass);
      await p.getByLabel("Open transfer").setInputFiles(file);
      await expect(p.locator("#transfer-result")).toContainText("File opened.");
    }
    await withReceiver(async (p) => {
      expect(await records(p)).toHaveLength(0);
      const writes = await countWrites(p);
      await inspect(p);
      const transfer = p.locator("#transfer"),
        merge = transfer.getByText("Confirm merge");
      await expect(transfer).toContainText(
        expected.length + " records are only in the file.",
      );
      await transfer.getByText(/deletion history uncertain/).click();
      const queue = transfer.locator(".queue-review");
      for (let i = 0; i < expected.length; i += 20) {
        if (i) await queue.getByText("Next items").click();
        await expect(queue.locator("input")).toHaveCount(
          Math.min(20, expected.length - i),
        );
        await expect(queue.locator("input:checked")).toHaveCount(0);
      }
      await expect(merge).toBeDisabled();
      await queue.getByText(/Include all reviewed items/).click();
      await expect(transfer.getByRole("alert")).toHaveCount(0);
      await expect(transfer).toContainText(expected.length + " additions");
      expect(await records(p)).toHaveLength(0);
      expect(await writes.evaluate((x) => x.writes)).toBe(0);
      p.once("dialog", (d) => d.accept());
      await merge.click();
      await expect(transfer).toContainText(
        "Verified " + expected.length + " records.",
      );
      expect(await writes.evaluate((x) => x.writes)).toBe(expected.length);
      expect(isDeepStrictEqual(await records(p), expected)).toBe(true);
    });
    await withReceiver(async (p) => {
      const restored = await records(p);
      expect(isDeepStrictEqual(restored, expected)).toBe(true);
      expect(restored.filter((r) => r.v.file)).toHaveLength(4);
      for (const original of fixture.filter((r) => r.v.file)) {
        const file = restored.find((r) => r.id === original.id)!.v.file;
        expect(
          Buffer.from(file.split(",")[1], "base64").equals(
            Buffer.from(original.v.file.split(",")[1], "base64"),
          ),
        ).toBe(true);
      }
      const counter = await countWrites(p);
      await inspect(p);
      await expect(p.locator("#transfer-result")).toContainText(
        "All backed-up categories matched",
      );
      await expect(p.getByText("Confirm merge")).toBeDisabled();
      expect(await counter.evaluate((x) => x.writes)).toBe(0);
      expect(isDeepStrictEqual(await records(p), expected)).toBe(true);
    });
  } finally {
    await workspace.remove();
  }
});
