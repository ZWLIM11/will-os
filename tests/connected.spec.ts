import { test, expect } from "@playwright/test";
import { fits, setKeyboard } from "./keyboardViewport";
import { randomBytes, sign, generateKeyPairSync } from "node:crypto";
import { checkGallery } from "./gallery";
import { unstable_dev } from "wrangler";
import AxeBuilder from "@axe-core/playwright";
import { apps } from "../src/app/registry";
import { publicPages } from "../src/identity";
import { bridge } from "../server/pc-bridge.mjs";
import { CodexRoom } from "../server/codex-room.mjs";

test("combined site protects setup, private files and owner sessions in local workerd", async ({
  browser,
  playwright,
}) => {
  test.setTimeout(210000);
  const origin = "https://127.0.0.1:4286";
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const issued = Date.now().toString();
  const proof =
    issued +
    "." +
    sign(
      null,
      Buffer.from("WILL OS / owner activation / v2 / " + issued),
      privateKey,
    ).toString("base64url");
  const phrase = randomBytes(25).toString("hex");
  const worker = await unstable_dev("server/site.mjs", {
    config: "wrangler.jsonc",
    local: true,
    ip: "127.0.0.1",
    port: 4286,
    inspectorPort: 9286,
    persist: false,
    localProtocol: "https",
    vars: {
      SITE_ORIGIN: origin,
      ACTIVATION_PUBLIC_KEY: publicKey.export({ format: "jwk" }).x!,
    },
    logLevel: "error",
    experimental: {
      disableExperimentalWarning: true,
      forceLocal: true,
      disableDevRegistry: true,
      watch: false,
    },
  });
  const remote = await playwright.request.newContext({
    ignoreHTTPSErrors: true,
  });
  const calls: string[] = [];
  const room = new CodexRoom(
    async (emit: (kind: string, value?: string) => void) => ({
      model: "mock",
      async start(text: string) {
        calls.push(text);
        emit("ready", "mock");
        emit("delta", "Fixture reply\n+test only");
        emit("completed");
      },
      async interrupt() {
        emit("interrupted");
      },
      close() {},
    }),
  );
  const local = bridge({
    origin,
    port: 4287,
    room,
    redeem: async (fields: Record<string, string>) => {
      const res = await remote.post(origin + "/auth/pc-claim", {
        form: fields,
        headers: { "X-Will-Intent": "claim" },
      });
      return res.ok() ? res.json() : null;
    },
  });
  try {
    const ctx = await browser.newContext({ ignoreHTTPSErrors: true });
    const page = await ctx.newPage();
    const request = ctx.request;
    const errors: string[] = [];
    page.on("pageerror", (error) => {
      const route = new URL(page.url()).pathname;
      const operation = error.message.match(
        /Failed to execute '[a-zA-Z]+' on '[a-zA-Z]+'/,
      );
      errors.push(
        [route, error.name, operation?.[0]].filter(Boolean).join(" "),
      );
    });
    const post = (args: Record<string, string>, site = origin) =>
      request.post(origin + "/login", {
        form: args,
        headers: { Origin: site },
        maxRedirects: 0,
      });
    const profile = await remote.get(origin + "/assets/WILL-OS.mobileconfig");
    expect(profile.status()).toBe(200);
    expect(profile.headers()["content-type"]).toContain(
      "application/x-apple-aspen-config",
    );
    expect(profile.headers()["set-cookie"]).toBeUndefined();
    expect(await profile.text()).toContain("com.apple.webClip.managed");
    await page.goto(origin);
    await expect(page.locator("script")).toHaveCount(0);
    await page
      .getByRole("link", { name: "The Sanctuary", exact: true })
      .click();
    await expect(page).toHaveURL(origin + "/login");
    const viewport = page.locator('meta[name="viewport"]');
    await expect(viewport).toHaveAttribute("content", /viewport-fit=cover/);
    const manifest = page.locator('link[rel="manifest"]');
    await expect(manifest).toHaveAttribute(
      "href",
      "/assets/will-os.webmanifest",
    );
    await expect(page.locator(".install")).toHaveAttribute("href", "/install");
    await expect(page.getByLabel("One-time setup code")).toBeVisible();
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
    expect((await request.get(origin + "/api/session")).status()).toBe(401);
    expect((await request.get(origin + "/app/assets/secret.js")).status()).toBe(
      401,
    );
    expect(
      (
        await post(
          { proof, passphrase: phrase, repeat: phrase },
          "https://untrusted.invalid",
        )
      ).status(),
    ).toBe(403);
    expect(
      (
        await post({
          proof: randomBytes(64).toString("base64url"),
          passphrase: phrase,
          repeat: phrase,
        })
      ).status(),
    ).toBe(401);
    const past = String(Date.now() - 16 * 60000);
    const expired =
      past +
      "." +
      sign(
        null,
        Buffer.from("WILL OS / owner activation / v2 / " + past),
        privateKey,
      ).toString("base64url");
    expect(
      (
        await post({ proof: expired, passphrase: phrase, repeat: phrase })
      ).status(),
    ).toBe(401);
    const mismatch = await post({
      proof,
      passphrase: phrase,
      repeat: phrase + "x",
    });
    expect(mismatch.status()).toBe(400);
    expect((await request.get(origin + "/api/session")).status()).toBe(401);
    await page.reload();
    await expect(page.getByLabel("One-time setup code")).toBeVisible();
    await expect(page.getByLabel(/Remember this trusted/)).not.toBeChecked();
    await page.getByLabel(/Remember this trusted/).check();
    await page.getByLabel("One-time setup code").fill(proof);
    await page.getByLabel("Choose a password").fill(phrase);
    await page.getByLabel("Repeat password").fill(phrase);
    const result = page.waitForResponse(
      (r) => r.url() === origin + "/login" && r.request().method() === "POST",
    );
    await page.getByRole("button").click();
    expect((await result).status()).toBe(303);
    await expect(
      page.getByRole("heading", { level: 1, name: "Today" }),
    ).toBeVisible();
    await expect(manifest).toHaveAttribute(
      "href",
      "/assets/will-os.webmanifest",
    );
    await expect(viewport).toHaveAttribute("content", /viewport-fit=cover/);
    for (const entry of apps) {
      const loaded = await page.goto(origin + entry.route);
      expect(loaded?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        entry.id === "home" ? "Today" : entry.label,
      );
      await expect(page.getByText("Loading workspace…")).toHaveCount(0);
      await expect(page.locator("main")).not.toContainText("Unable to load");
    }
    expect(errors).toEqual([]);
    await checkWorkspaceSync(page, browser, origin, phrase);
    await checkGallery(page, remote, origin, phrase);
    await page.goto(origin + "/app/lab/codex");
    await page.getByRole("button", { name: "Run Codex" }).click();
    await expect(page.getByText("Ready for review")).toBeVisible();
    await page.getByText("Connection and usage").click();
    await expect(page.locator(".connection-check")).toContainText("v1");
    const toWorker: string[] = [];
    page.on("request", (r) => {
      if (r.url() === origin + "/auth/pc") toWorker.push(r.postData() || "");
    });
    await page.getByLabel("Coding prompt").fill("Inspect synthetic source");
    await page.getByLabel("Attach source text").setInputFiles({
      name: "test.ts",
      mimeType: "text/plain",
      buffer: Buffer.from("const before = 7;"),
    });
    await page.getByLabel("Edit a copy of test.ts").fill("const after = 42;");
    await page.getByText("View changes").click();
    await expect(page.locator(".code-patch .add").last()).toContainText(
      "+const after",
    );
    await page.getByText("Review request").click();
    const outgoing = await page
      .locator(".code-review details pre")
      .textContent();
    expect(calls.length).toBe(0);
    await page.getByText("Approve & run once").click();
    await expect(page.locator(".codex-reply")).toContainText("Fixture reply");
    expect(calls).toHaveLength(1);
    expect(calls[0]).toBe(outgoing);
    expect(calls[0]).toContain("const after");
    expect(calls[0]).not.toContain("const before");
    expect(toWorker.length).toBeGreaterThan(0);
    expect(toWorker.join("")).not.toMatch(/Inspect|source|const|test.ts/);
    await page.getByLabel("Coding prompt").fill("Next step");
    await page.getByText("Review request").click();
    await page.getByText("Approve & run once").click();
    await expect(page.getByText("Turn 2 / 8", { exact: false })).toBeVisible();
    await expect(page.locator(".code-chat details")).toHaveCount(1);
    expect(calls).toHaveLength(2);
    await page.getByText("End conversation", { exact: true }).click();
    await expect(page.getByText("Ready for review")).toBeVisible();
    await page.screenshot({
      path: "test-results/integrated.png",
      fullPage: true,
    });
    await page.setViewportSize({ width: 375, height: 810 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
    await page.setViewportSize({ width: 1280, height: 800 });
    expect(
      (
        await request.post(origin + "/api/codex", {
          headers: { Origin: origin, "X-Will-Intent": "codex" },
          data: { action: "status" },
        })
      ).status(),
    ).toBe(404);
    const src = (await page
      .locator('script[type="module"]')
      .first()
      .getAttribute("src"))!;
    expect(src).toMatch(/^\/app\/assets\//);
    expect(
      (await request.get(origin + src)).headers()["cache-control"],
    ).toContain("no-store");
    expect((await request.get(origin + src.slice(4))).status()).toBe(404);
    const session = await (
      await ctx.request.get(origin + "/api/session")
    ).json();
    expect(session.absolute - session.now).toBeGreaterThan(29 * 86400000);
    expect(session.expires - session.now).toBeLessThanOrEqual(7200000);
    expect(
      (
        await ctx.request.post(origin + "/auth/activity", {
          form: { submit: "1" },
          headers: { Origin: "https://example.invalid" },
        })
      ).status(),
    ).toBe(403);
    const prior = (await ctx.cookies()).find(
      (x) => x.name === "__Host-will-owner",
    )!;
    expect(prior.secure && prior.httpOnly && prior.sameSite === "Strict").toBe(
      true,
    );
    await page.goto(origin + "/app/work/data-studio");
    await expect(
      page.getByRole("heading", { name: "Data Studio", exact: true }),
    ).toBeVisible();
    await page.goto(origin + "/app/settings");
    await expect(page.getByText(/Owner verified/)).toBeVisible();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL(origin + "/login");
    await expect(page.getByLabel("One-time setup code")).toHaveCount(0);
    expect((await request.get(origin + src)).status()).toBe(401);
    expect(
      (
        await request.get(origin + "/api/session", {
          headers: { Cookie: prior.name + "=" + prior.value },
        })
      ).status(),
    ).toBe(401);
    expect(
      (await post({ proof, passphrase: phrase, repeat: phrase })).status(),
    ).toBe(401);
    await page.getByLabel("Password").fill(phrase);
    await page.getByRole("button").click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Today" }),
    ).toBeVisible();
    const secondary = await browser.newContext({ ignoreHTTPSErrors: true });
    try {
      const next = randomBytes(23).toString("hex");
      expect(
        (
          await secondary.request.post(origin + "/login", {
            form: { passphrase: phrase, label: "Other" },
            headers: { Origin: origin },
            maxRedirects: 0,
          })
        ).status(),
      ).toBe(303);
      await page.goto(origin + "/app/settings");
      await expect(page.getByText("Other", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Revoke", exact: true }).click();
      await expect(page.getByText(/This ends hosted access/)).toBeVisible();
      const revokeUrl = origin + "/auth/revoke";
      let attempts = 0;
      page.on("request", (r) => {
        if (r.url() === revokeUrl) attempts++;
      });
      await page.route(revokeUrl, (r) => r.abort(), { times: 1 });
      await page.getByLabel("Current owner password").fill(phrase);
      await page.getByRole("button", { name: "Verify and continue" }).click();
      await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
        "Could not confirm sign-out",
      );
      const refreshed = page.waitForResponse(origin + "/api/session");
      await page
        .getByRole("button", { name: "Close and refresh sessions" })
        .click();
      expect((await refreshed).status()).toBe(200);
      await expect(
        page.getByText("This session is still listed as active."),
      ).toBeVisible();
      expect(
        (await secondary.request.get(origin + "/api/session")).status(),
      ).toBe(200);
      expect(attempts).toBe(1);
      await page.getByRole("button", { name: "Revoke", exact: true }).click();
      await page.getByLabel("Current owner password").fill(phrase);
      const response = page.waitForResponse(revokeUrl);
      await page.getByRole("button", { name: "Verify and continue" }).click();
      expect((await response).status(), "Local revoke response status").toBe(
        200,
      );
      expect(attempts).toBe(2);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.getByText(/Hosted access revoked/)).toBeVisible();
      expect(
        (await secondary.request.get(origin + "/api/session")).status(),
      ).toBe(401);
      expect(
        (
          await secondary.request.post(origin + "/login", {
            form: { passphrase: phrase, label: "Other" },
            headers: { Origin: origin },
            maxRedirects: 0,
          })
        ).status(),
      ).toBe(303);
      const originalViewport = page.viewportSize()!;
      await page.setViewportSize({ width: 320, height: 844 });
      await page.getByRole("button", { name: "Change password" }).click();
      await page.getByLabel("Current owner password").fill(phrase);
      await setKeyboard(page, 300, 28);
      await fits(page.getByLabel("Current owner password"));
      await page.getByLabel("New password", { exact: true }).fill(next);
      const repeat = page.getByLabel("Repeat new password");
      await repeat.fill(next);
      await fits(repeat);
      const confirm = page.getByRole("button", { name: "Verify and continue" });
      await fits(confirm);
      await fits(page.getByRole("button", { name: "Cancel", exact: true }));
      await confirm.click();
      await expect(page.getByText(/Password changed/)).toBeVisible();
      await setKeyboard(page, 844);
      await page.setViewportSize(originalViewport);
      expect(
        (await secondary.request.get(origin + "/api/session")).status(),
      ).toBe(401);
      expect((await post({ passphrase: phrase })).status()).toBe(401);
      expect((await post({ passphrase: next })).status()).toBe(303);
    } finally {
      await secondary.close();
    }
    for (let i = 0; i < 5; i++)
      expect((await post({ passphrase: phrase + "wrong" })).status()).toBe(401);
    expect((await post({ passphrase: phrase })).status()).toBe(429);
    await ctx.close();
  } finally {
    local.closeAllConnections();
    local.close();
    await remote.dispose();
    await worker.stop();
  }
});

test("static public identity, direct links and mobile width", async ({
  page,
}) => {
  test.setTimeout(50000);
  for (const path of Object.keys(publicPages)) {
    await page.goto("http://127.0.0.1:4272" + path);
    await expect(page.locator(".tile")).toHaveCount(path === "/" ? 8 : 3);
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    if (path === "/gallery") {
      await page.getByRole("button", { name: /Moonrise/ }).press("Enter");
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    await expect(page.locator(".lock")).toHaveAttribute("href", "/app");
    await expect(page.locator("script")).toHaveCount(0);
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (path === "/" && (width === 390 || width === 1440))
        await page.screenshot({
          path: "test-results/site-" + width + ".png",
          fullPage: true,
        });
    }
  }
});

test("public appearance stays script-free and passes only the palette", async ({
  page,
}) => {
  test.setTimeout(65000);
  const origin = "http://127.0.0.1:4272";
  for (const [i, theme] of [
    "Ivory",
    "Silver",
    "System",
    "Obsidian",
  ].entries()) {
    await page.setViewportSize({
      width: [1440, 820, 390, 320][i],
      height: 840,
    });
    await page.goto(origin + "/gallery");
    await page.getByRole("button", { name: "Choose theme" }).press("Enter");
    await page.locator("#will-themes").getByText(theme).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(page.locator("script")).toHaveCount(0);
    await expect(page.locator(".mast nav a").first()).toHaveAttribute(
      "href",
      "/" + theme.toLowerCase(),
    );
    await page.getByRole("button", { name: "Switch application" }).click();
    await expect(page.locator("#will-apps a")).toHaveCount(8);
    await expect(page.locator("#will-apps a").last()).toHaveAttribute(
      "href",
      "/app",
    );
    await expect(page.locator("#will-apps a").nth(4)).toHaveAttribute(
      "href",
      "https://me-myself.limziwei2004.workers.dev/?will-theme=" +
        theme +
        "#books",
    );
    await page.keyboard.press("Escape");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
  }
});

async function checkWorkspaceSync(
  laptop: import("@playwright/test").Page,
  browser: import("@playwright/test").Browser,
  origin: string,
  phrase: string,
) {
  const api = origin + "/api/workspace-sync";
  const latest = () => laptop.request.get(api);
  const phone = await browser.newContext({
    ignoreHTTPSErrors: true,
    viewport: { width: 320, height: 660 },
    hasTouch: true,
  });
  const id = "01000000-0000-4000-8000-000000000001";
  const record = (
    page: import("@playwright/test").Page,
    title: string | null,
  ) =>
    page.evaluate(
      ({ id, title }) =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open("will-local-demo");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction("rows", "readwrite");
            const rows = tx.objectStore("rows");
            if (title)
              rows.put({
                id,
                kind: "note",
                updated: new Date().toISOString(),
                v: {
                  title,
                  body: "Synthetic workspace sync fixture",
                  date: "2026-12-24",
                },
              });
            else rows.delete(id);
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onabort = () => {
              db.close();
              reject(tx.error);
            };
          };
        }),
      { id, title },
    );
  const title = (page: import("@playwright/test").Page) =>
    page.evaluate(
      (id) =>
        new Promise<string | undefined>((resolve, reject) => {
          const open = indexedDB.open("will-local-demo");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result;
            const request = db.transaction("rows").objectStore("rows").get(id);
            request.onsuccess = () => {
              db.close();
              resolve(request.result?.v?.title);
            };
            request.onerror = () => {
              db.close();
              reject(request.error);
            };
          };
        }),
      id,
    );
  const panel = (page: import("@playwright/test").Page) =>
    page.locator("#workspace-sync");
  try {
    expect((await phone.request.get(api)).status()).toBe(401);
    await laptop.goto(origin + "/app/settings");
    await record(laptop, "Laptop fixture");
    await panel(laptop)
      .getByRole("button", { name: "Generate sync code" })
      .click();
    const code = await panel(laptop).getByLabel("Sync code").inputValue();
    await panel(laptop)
      .getByRole("button", { name: "Connect this device" })
      .click();
    await expect(panel(laptop).getByRole("status")).toHaveText("Up to date", {
      timeout: 20000,
    });
    const encrypted = await latest();
    const ciphertext = await encrypted.body();
    expect(encrypted.headers()["cache-control"]).toContain("no-store");
    expect(ciphertext.includes("Laptop fixture")).toBe(false);
    expect(
      (
        await laptop.request.put(api, {
          headers: {
            Origin: origin,
            "If-Match": '"0"',
            "Content-Type": "application/octet-stream",
          },
          data: ciphertext,
        })
      ).status(),
    ).toBe(412);
    expect(
      (
        await laptop.request.put(api, {
          headers: {
            Origin: "https://other.invalid",
            "If-Match": '"1"',
            "Content-Type": "application/octet-stream",
          },
          data: ciphertext,
        })
      ).status(),
    ).toBe(403);

    const mobile = await phone.newPage();
    await mobile.goto(origin + "/app/settings");
    await mobile.getByLabel("Password", { exact: true }).fill(phrase);
    await mobile.getByRole("button", { name: "Enter workspace" }).click();
    await mobile.goto(origin + "/app/settings");
    await panel(mobile).getByLabel("Sync code").fill("d".repeat(64));
    await panel(mobile)
      .getByRole("button", { name: "Connect this device" })
      .click();
    await expect(panel(mobile).getByRole("status")).toContainText(
      "could not unlock",
    );
    await panel(mobile).getByLabel("Sync code").fill(code);
    await panel(mobile)
      .getByRole("button", { name: "Connect this device" })
      .click();
    await expect(panel(mobile).getByRole("status")).toHaveText("Up to date", {
      timeout: 20000,
    });
    expect(await title(mobile)).toBe("Laptop fixture");

    // Pause incoming sync while both devices make independent edits.
    await mobile.route(api, (route) => route.abort());
    await record(mobile, "Phone edit");
    await record(laptop, "Laptop edit");
    await panel(laptop).getByRole("button", { name: "Sync now" }).click();
    await expect.poll(async () => (await latest()).headers().etag).toBe('"2"');
    await mobile.unroute(api);
    await panel(mobile).getByRole("button", { name: "Sync now" }).click();
    await expect(panel(mobile).getByRole("status")).toHaveText(
      "Review changes to continue sync.",
    );
    expect(await title(mobile)).toBe("Phone edit");
    await panel(mobile).getByText("Review 1 conflicting records").click();
    await panel(mobile)
      .getByRole("radio", { name: /Cloud copy/ })
      .check();
    await panel(mobile).getByRole("button", { name: "Apply choices" }).click();
    await expect(panel(mobile).getByRole("status")).toHaveText("Up to date");
    expect(await title(mobile)).toBe("Laptop edit");

    await record(mobile, null);
    await mobile.evaluate(() => window.dispatchEvent(new Event("pageshow")));
    await expect.poll(async () => (await latest()).headers().etag).toBe('"3"');
    await laptop.reload();
    await expect.poll(() => title(laptop), { timeout: 15000 }).toBeUndefined();
    const width = await mobile.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(width).toBe(320);
  } finally {
    await phone.request.post(origin + "/auth/logout", {
      headers: { Origin: origin },
    });
    await phone.close();
  }
}
