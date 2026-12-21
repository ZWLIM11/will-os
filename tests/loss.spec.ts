import { test, expect, type Browser, type Page } from "@playwright/test";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { readFile, readdir } from "node:fs/promises";
import { platform, release } from "node:os";
import { lossCheck } from "../scripts/loss-check.mjs";
import AxeBuilder from "@axe-core/playwright";

async function setup(
  browser: Browser,
  file: string,
  width: number,
  errors: string[],
) {
  const context = await browser.newContext({
    offline: true,
    viewport: { width, height: width === 390 ? 844 : 960 },
    acceptDownloads: true,
    hasTouch: width === 390,
  });
  const p = await context.newPage();
  p.on("request", (r) => {
    if (!/^(file|blob):/.test(r.url())) errors.push("network request");
  });
  p.on("pageerror", (e) => errors.push(e.name));
  await p.goto(pathToFileURL(file).href);
  await expect(p.locator("#prepare")).toBeDisabled();
  await p.getByRole("button", { name: "Check this browser" }).click();
  await expect(p.getByRole("status")).toContainText("Recovery still untested", {
    timeout: 12000,
  });
  await expect(p.locator("#prepare")).toBeEnabled();
  await clean(p);
  return p;
}
async function download(p: Page, id: string) {
  const ready = p.waitForEvent("download");
  await p.locator(id).click();
  return readFile(await (await ready).path());
}
async function clean(p: Page) {
  expect(
    await p.evaluate(async () => ({
      fixtures: (await indexedDB.databases()).length,
      local: localStorage.length,
      session: sessionStorage.length,
    })),
  ).toEqual({ fixtures: 0, local: 0, session: 0 });
}
test("recover practice files independently after closing the source profile", async ({
  browser,
}, info) => {
  test.setTimeout(160000);
  const path = info.outputPath("loss.html");
  await lossCheck(path, true);
  const errors: string[] = [];
  const laptop = await setup(browser, path, 1440, errors);
  const unverified = (await download(laptop, "#save-report")).toString();
  expect(unverified).toContain("Result · Unverified");
  expect(unverified).toContain("Total time in seconds · Unknown");
  await laptop.locator("#prepare").click();
  await expect(laptop.locator("output")).toHaveText(/Copy ready|Incomplete/, {
    timeout: 20000,
  });
  await expect(laptop.locator("output")).toContainText("Copy ready");
  const bytes = await download(laptop, "#copy");
  const proof = await download(laptop, "#recovery");
  expect(bytes.includes("Practice note")).toBe(false);
  expect(bytes.includes(proof.subarray(17))).toBe(false);
  await clean(laptop);
  await laptop.context().close();
  expect(laptop.isClosed()).toBe(true);
  const input = {
    name: "synthetic.willpractice",
    mimeType: "application/octet-stream",
    buffer: bytes,
  };
  const separate = {
    name: "synthetic.willproof",
    mimeType: "application/octet-stream",
    buffer: proof,
  };
  for (const width of [1440, 390]) {
    const results = [];
    for (let i = 0; i < 3; i++) {
      const page = await setup(browser, path, width, errors);
      try {
        await page.locator("#package").setInputFiles(input);
        await page.locator("#paper").setInputFiles(separate);
        if (width === 390)
          await page.getByRole("button", { name: "Run recovery check" }).tap();
        else await page.locator("#restore").press("Enter");
        const out = page.getByRole("status");
        await expect(out).toContainText(/Passed|Incomplete/, {
          timeout: 30000,
        });
        await expect(out).toContainText("Passed · 1,002");
        await expect(page.locator("#package")).toHaveValue("");
        await expect(page.locator("#paper")).toHaveValue("");
        await clean(page);
        results.push(JSON.parse((await out.getAttribute("data-metrics"))!));
        if (i === 0) {
          await page.getByLabel("Native file picker").selectOption("Blocked");
          await page.getByLabel(/Total time including/).fill("130");
          const report = await download(page, "#save-report");
          expect(report.toString()).toContain(
            "Synthetic records, rollback and cleanup checked",
          );
          expect(report.toString()).toContain("Native file picker · Blocked");
          expect(report.toString()).toContain("Total time in seconds · 130");
          expect(report.toString()).toMatch(/Unlock in ms · [0-9]+/);
          expect(report.toString()).not.toMatch(
            /WILL-PRACTICE|synthetic\.will|Practice note|file:\/\/|blob:/i,
          );
          expect(report.includes(proof.subarray(17))).toBe(false);
          await clean(page);
          await page.addStyleTag({ content: "html{font-size:200%}" });
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBeLessThanOrEqual(width);
          const axe = await new AxeBuilder({ page }).analyze();
          expect(axe.violations.map((v) => v.id)).toEqual([]);
        }
      } finally {
        await page.context().close();
      }
    }
    console.log(
      "Recovery run",
      platform(),
      release(),
      browser.version(),
      width,
      JSON.stringify(results),
    );
  }
  // Aborted, incomplete or unrelated inputs never present a successful run.
  for (const mode of ["hidden", "truncated", "wrong extension"]) {
    const receiver = await setup(browser, path, 390, errors);
    try {
      const restore = receiver.locator("#restore");
      await restore.tap();
      await expect(receiver.locator("#package")).toBeFocused();
      await receiver.locator("#package").setInputFiles({
        ...input,
        name: mode === "wrong extension" ? "unrelated.will" : input.name,
        buffer: mode === "truncated" ? bytes.subarray(0, 300) : bytes,
      });
      await restore.tap();
      await expect(receiver.locator("#paper")).toBeFocused();
      await receiver.locator("#paper").setInputFiles(separate);
      if (mode === "hidden") {
        await restore.evaluate((el) => {
          (el as HTMLButtonElement).click();
          Object.defineProperty(document, "hidden", {
            configurable: true,
            value: true,
          });
          document.dispatchEvent(new Event("visibilitychange"));
          Reflect.deleteProperty(document, "hidden");
        });
      } else await restore.tap();
      const out = receiver.getByRole("status");
      await expect(out).toContainText(
        mode === "hidden" ? "left the foreground" : "Incomplete",
        { timeout: 15000 },
      );
      await expect(out).not.toHaveAttribute("data-metrics");
      await expect(receiver.locator("#paper")).toHaveValue("");
      await clean(receiver);
    } finally {
      await receiver.context().close();
    }
  }
  const wrong = await setup(browser, path, 390, errors);
  try {
    await wrong.locator("#package").setInputFiles(input);
    await wrong.locator("#paper").setInputFiles({
      ...separate,
      buffer: Buffer.from("WILL-PRACTICE-33 " + crypto.randomUUID()),
    });
    await wrong.locator("#restore").tap();
    await expect(wrong.getByRole("status")).toContainText("Incomplete", {
      timeout: 15000,
    });
    const report = (await download(wrong, "#save-report")).toString();
    expect(report).toContain("Result · Incomplete");
    expect(report).toContain("Unlock in ms · Unknown");
    await clean(wrong);
  } finally {
    await wrong.context().close();
  }
  expect(errors).toEqual([]);
});

test("practice bundles and recovery materials stay outside application builds", async () => {
  for (const name of ["public", "connected", "sanctuary", "production"]) {
    const root = join("dist", name);
    const files = await readdir(root, { recursive: true });
    expect(files.some((f) => /\.(html|js)$/.test(f))).toBe(true);
    for (const file of files) {
      expect(file).not.toMatch(/\.(willpractice|willproof)$/i);
      if (!/\.(m?js|html|map)$/i.test(file)) continue;
      const text = await readFile(join(root, file), "utf8");
      expect(
        /WILL_OS_V36_TRIAL|WILL-PRACTICE-33|test-vault-bench-|test-vault-only|WILL-DRAFT-LAB-34|Fixture-only report 34|draftLab/.test(
          text,
        ),
        file,
      ).toBe(false);
    }
  }
});
