import { test, expect, type Page } from "@playwright/test";
import { records } from "./records";
import { randomBytes } from "node:crypto";
import { ownerServer, verifier } from "../server/owner.mjs";
import { generateKeyPair, exportJWK, SignJWT } from "jose";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
test("owner login, file isolation, sign-out, expiry and cross-tab lock", async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(45000);
  const phrase = randomBytes(24).toString("hex");
  let clock = Date.now();
  const server = ownerServer(await verifier(phrase), 4275, () => clock);
  try {
    const origin = "http://sanctuary.localhost:4275";
    await page.goto(origin + "/app/life/calendar");
    await expect(page).toHaveURL(origin + "/login");
    await expect(page.getByRole("heading")).toHaveText("The Sanctuary");
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
    await page.setViewportSize({ width: 360, height: 760 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    await page.screenshot({ path: "test-results/sanctuary-login.png" });
    await page
      .getByLabel("Owner passphrase")
      .fill("a wrong synthetic passphrase");
    await page.getByRole("button").click();
    await expect(page.getByRole("alert")).toHaveText(/did not match/);
    const signIn = async () => {
      await page.getByLabel("Owner passphrase").fill(phrase);
      await page.getByRole("button").click();
      await expect(
        page.getByRole("heading", { level: 1, name: "Today" }),
      ).toBeVisible();
    };
    await signIn();
    await expect(
      page.getByRole("button", { name: "Sign out", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360);
    const cookie = (await context.cookies()).find(
      (c) => c.name === "__Host-will-owner",
    );
    expect(
      cookie?.httpOnly && cookie.secure && cookie.sameSite === "Strict",
    ).toBeTruthy();
    const asset = await page
      .locator("script[type=module]")
      .first()
      .getAttribute("src");
    expect(asset).toMatch(/^\/assets\//);
    const denied = await context.newPage();
    const loaded: string[] = [];
    denied.on("request", (r) => loaded.push(new URL(r.url()).pathname));
    await denied.route("**/api/session", (route) =>
      route.fulfill({ status: 401, body: "" }),
    );
    await denied.goto(origin + "/app/lab/codex");
    await expect(denied.getByRole("status")).toContainText("locked");
    expect(loaded.some((name) => /\/(Workspace|Codex)-/.test(name))).toBe(
      false,
    );
    await expect(
      denied.getByRole("button", { name: "Quick capture" }),
    ).toHaveCount(0);
    await denied.close();
    const other = await context.newPage();
    await other.goto(origin + "/app/settings");
    await expect(other.getByText(/Owner verified/)).toBeVisible();
    await other.goto(origin + "/app/life/finance");
    await expect(other.getByText("Add entry")).toHaveCount(0);
    await other.getByLabel("Privacy mode").uncheck();
    await expect(other.getByText("Add entry")).toBeVisible();
    await other.goto(origin + "/app/settings");
    await expect(other.getByText(/Owner verified/)).toBeVisible();
    await expect(other.getByText("Enable offline")).toHaveCount(0);
    // Go back to an authenticated GET after logout, not a failed form POST.
    await page.goto(origin + "/app/life/calendar");
    await expect(
      page.getByRole("button", { name: "Sign out", exact: true }),
    ).toBeVisible();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL(origin + "/login");
    await expect(other.getByRole("status")).toHaveText(/locked/);
    await page.goBack();
    await expect(page).toHaveURL(origin + "/login");
    await other.close();
    await page.goto(origin + asset);
    expect(await page.locator("body").textContent()).toContain(
      "Access unavailable",
    );
    await page.goto(origin + "/login");
    await signIn();
    clock += 31 * 60000;
    await page.goto(origin + "/app");
    await expect(
      page.getByRole("heading", { level: 1, name: "Today" }),
    ).toBeVisible();
    clock += 85 * 60000;
    await page.goto(origin + "/app");
    await expect(page.getByRole("alert")).toContainText("Workspace locks in");
    await page.getByRole("button", { name: "Continue working" }).click();
    await expect(page.getByText(/Workspace locks in/)).toHaveCount(0);
    await page.goto(origin + "/app/settings");
    await page.getByLabel(/Keep the latest/).check();
    await page.getByLabel("Quick capture").click();
    await page.getByRole("dialog").getByLabel("Title").fill("Protected draft");
    clock += 2 * 3600000;
    await page.goto(origin + "/app");
    await expect(page).toHaveURL(origin + "/login");
    expect((await page.goto(origin + "/api/session"))?.status()).toBe(401);
    await page.goto(origin + "/login");
    await expect(page.getByText("Protected draft")).toHaveCount(0);
    await signIn();
    await page.getByLabel("Quick capture").click();
    await page.getByText("Recover task draft").click();
    await expect(page.getByRole("dialog").getByLabel("Title")).toHaveValue(
      "Protected draft",
    );
    await page.getByText("Save task", { exact: true }).click();
    await expect(page.getByRole("dialog").getByRole("status")).toHaveText(
      "Task saved.",
    );
    await page.keyboard.press("Escape");
    await page.goto(origin + "/app/settings");
    await page
      .getByLabel("Backup passphrase")
      .fill(randomBytes(18).toString("hex"));
    await page.getByText("Export encrypted backup", { exact: true }).click();
    await page.getByLabel("Current owner password").fill(phrase);
    const ready = page.waitForEvent("download");
    await page.getByRole("button", { name: "Verify and continue" }).click();
    expect((await ready).suggestedFilename()).toBe("backup.will");
    await context.setOffline(true);
    await expect(
      page.getByRole("status").filter({ hasText: "Your workspace is locked." }),
    ).toBeVisible();
    await expect(page.getByLabel("Backup passphrase")).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Sign in again" }),
    ).toBeVisible();
    await context.setOffline(false);
    expect((await request.get("http://127.0.0.1:4275/app")).status()).toBe(403);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
test("fresh owner access after source closure does not recreate local records", async ({
  page,
  browser,
}) => {
  const phrase = randomBytes(24).toString("hex");
  const server = ownerServer(await verifier(phrase), 4275);
  const origin = "http://sanctuary.localhost:4275";
  async function enter(client: Page) {
    await client.goto(origin + "/app");
    await expect(client).toHaveURL(origin + "/login");
    await client.getByLabel("Owner passphrase").fill(phrase);
    await client.getByRole("button").click();
    await expect(
      client.getByRole("heading", { name: "Today", level: 1 }),
    ).toBeVisible();
  }
  try {
    await enter(page);
    await page.getByRole("button", { name: "Task", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill("Synthetic local record");
    await dialog.getByLabel("Title").press("Enter");
    await expect(dialog.getByRole("status")).toHaveText("Task saved.");
    expect(await records(page)).toHaveLength(1);
    await page.context().close();
    const receiver = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    try {
      const clean = await receiver.newPage();
      await enter(clean);
      await clean.goto(origin + "/app/settings#recovery");
      await expect(
        clean.getByText("This browser has no local records", { exact: true }),
      ).toBeVisible();
      expect(await records(clean)).toHaveLength(0);
      await expect(
        clean.getByRole("link", { name: "Import an encrypted backup" }),
      ).toBeVisible();
    } finally {
      await receiver.close();
    }
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
test("standalone Worker verifies signed claims before returning any built assets", async () => {
  const modulePath = pathToFileURL(resolve("dist/owner/worker.mjs")).href;
  const worker = (await import(modulePath)).default;
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const key = await exportJWK(publicKey);
  const env = {
    PRIVATE_HOST: "sanctuary.example.invalid",
    ACCESS_ISSUER: "https://sample.cloudflareaccess.com",
    OWNER_EMAIL: "owner@example.invalid",
    ACCESS_AUD: "sanctuary",
  };
  const original = globalThis.fetch;
  const certs: string[] = [];
  globalThis.fetch = async (arg) => {
    certs.push(String(arg));
    return Response.json({ keys: [{ ...key, kid: "test", alg: "RS256" }] });
  };
  try {
    const sign = (
      email = env.OWNER_EMAIL,
      audience = env.ACCESS_AUD,
      issuer = env.ACCESS_ISSUER,
      expiry = "2m",
    ) =>
      new SignJWT({ email })
        .setProtectedHeader({ alg: "RS256", kid: "test" })
        .setSubject("synthetic-owner")
        .setAudience(audience)
        .setIssuer(issuer)
        .setExpirationTime(expiry)
        .sign(privateKey);
    const send = async (path: string, jwt = "", host = env.PRIVATE_HOST) =>
      worker.fetch(
        new Request("https://" + host + path, {
          headers: { "Cf-Access-Jwt-Assertion": jwt },
        }),
        env,
      ) as Promise<Response>;
    const valid = await sign();
    for (const path of [
      "/",
      "/app",
      "/app/settings",
      "/api/session",
      "/assets/entry.js",
    ]) {
      expect((await send(path)).status).toBe(403);
      expect((await send(path, valid, "preview.invalid")).status).toBe(403);
    }
    for (const value of [
      await sign("other@example.invalid"),
      await sign(undefined, "other-app"),
      await sign(undefined, undefined, "https://other.cloudflareaccess.com"),
      await sign(undefined, undefined, undefined, "-1m"),
    ])
      expect((await send("/app", value)).status).toBe(403);
    const app = await send("/app/life/calendar", valid);
    expect(app.status).toBe(200);
    expect(app.headers.get("Cache-Control")).toContain("no-store");
    const html = await app.text();
    expect(html).not.toContain("manifest.webmanifest");
    const asset = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
    expect(asset).toBeTruthy();
    expect((await send(asset!)).status).toBe(403);
    expect((await send(asset!, valid)).status).toBe(200);
    expect((await send("/sw.js", valid)).status).toBe(404);
    expect((await send("/api/demo", valid)).status).toBe(404);
    const session = await (await send("/api/session", valid)).json();
    expect(session.provider).toBe("access");
    expect(session.expires).toBeGreaterThan(Date.now());
    expect(certs).toEqual([env.ACCESS_ISSUER + "/cdn-cgi/access/certs"]);
  } finally {
    globalThis.fetch = original;
  }
});
