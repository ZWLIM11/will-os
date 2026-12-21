import { expect, test } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { ownerServer, verifier } from "../server/owner.mjs";

// Only run the disposable owner adapter. Never persist browser state or request data.
for (const mode of [
  "undelivered",
  "lost reply",
  "refresh unavailable",
] as const) {
  test("ten session checks after " + mode, async ({ page, browser }) => {
    test.setTimeout(100000);
    const phrase = randomBytes(20).toString("hex");
    const origin = "http://sanctuary.localhost:4292";
    const server = ownerServer(await verifier(phrase), 4292);
    const other = await browser.newContext();
    const session = origin + "/api/session";
    const revoke = origin + "/auth/revoke";
    let attempts = 0,
      writes = 0;
    page.on("request", (r) => {
      if (r.url() === revoke) attempts++;
      if (r.method() === "POST") writes++;
    });
    try {
      const peer = await other.newPage();
      await peer.goto(origin + "/login");
      await page.goto(origin + "/login");
      for (let i = 1; i <= 10; i++) {
        for (const client of [page, peer]) {
          expect(
            await client.evaluate(async (passphrase) => {
              const response = await fetch("/login", {
                method: "POST",
                redirect: "manual",
                body: new URLSearchParams({ passphrase }),
              });
              return (
                response.type === "opaqueredirect" &&
                (await fetch("/api/session")).ok
              );
            }, phrase),
          ).toBe(true);
        }
        await page.goto(origin + "/app/settings");
        const button = page.getByRole("button", {
          name: "Revoke",
          exact: true,
        });
        await button.click();
        const dialog = page.getByRole("dialog");
        if (mode === "lost reply") {
          // The real local handler commits and rotates the cookie. Simulate
          // losing the reply before application code receives it.
          await page.evaluate(() => {
            const send = window.fetch.bind(window);
            window.fetch = async (url, init) => {
              const response = await send(url, init);
              if (url === "/auth/revoke" && response.ok) {
                window.fetch = send;
                throw new TypeError("Reply interrupted");
              }
              return response;
            };
          });
        } else await page.route(revoke, (r) => r.abort(), { times: 1 });
        await dialog.getByLabel("Current owner password").fill(phrase);
        const approve = dialog.getByRole("button", {
          name: "Verify and continue",
        });
        await approve.click();
        await expect(dialog.getByRole("alert")).toContainText(
          "Could not confirm sign-out",
        );
        await expect(approve).toBeDisabled();
        expect(
          (await dialog.getByLabel("Current owner password").inputValue())
            .length,
        ).toBe(0);
        expect(attempts).toBe(i);
        if (mode === "refresh unavailable")
          await page.route(
            session,
            (r) =>
              i % 2
                ? r.fulfill({ status: 503, body: "" })
                : r.fulfill({ status: 401, body: "" }),
            { times: 1 },
          );
        const before = writes;
        const reply = page.waitForResponse(
          (r) => r.url() === session && r.request().method() === "GET",
        );
        await dialog
          .getByRole("button", { name: "Close and refresh sessions" })
          .click();
        expect((await reply).status()).toBe(
          mode === "refresh unavailable" ? (i % 2 ? 503 : 401) : 200,
        );
        const expected =
          mode === "lost reply"
            ? "This session is listed as ended."
            : mode === "undelivered"
              ? "This session is still listed as active."
              : "Session status unknown.";
        await expect(page.getByText(expected, { exact: false })).toBeVisible();
        await expect(page.getByText(/Hosted access revoked/)).toHaveCount(0);
        expect(
          await peer.evaluate(async () => (await fetch("/api/session")).status),
        ).toBe(mode === "lost reply" ? 401 : 200);
        expect(writes).toBe(before);
        expect(attempts).toBe(i);
        if (mode === "undelivered") {
          await button.click();
          expect(
            (await dialog.getByLabel("Current owner password").inputValue())
              .length,
          ).toBe(0);
          await dialog.getByRole("button", { name: "Cancel" }).click();
        } else await expect(button).toHaveCount(0);
      }
    } finally {
      await other.close();
      server.closeAllConnections();
      server.close();
    }
  });
}
