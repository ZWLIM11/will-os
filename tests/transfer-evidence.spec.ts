import { test, expect } from "@playwright/test";
import { seal } from "../src/database/crypto";
import type { Row } from "../src/database/store";

test("attachment comparison hides raw files and a suppressed download stays unverified", async ({
  page,
}) => {
  test.setTimeout(45000);
  const pass = "offline test fixture only";
  const documentRow: Row = {
    kind: "document",
    id: crypto.randomUUID(),
    updated: new Date().toISOString(),
    v: {
      date: "2026-12-14",
      title: "跨设备文件".repeat(35),
      file: "data:application/pdf;base64,JVBERi0=",
    },
  };
  await page.setViewportSize({ width: 360, height: 650 });
  await page.goto("/app/settings#transfer");
  const inspect = async (row: Row) => {
    const data = await seal([row], pass, ["document"]);
    await page.getByLabel("Transfer passphrase").fill(pass);
    await page.getByLabel("Open transfer").setInputFiles({
      name: "example.will",
      mimeType: "application/octet-stream",
      buffer: Buffer.from(await data.arrayBuffer()),
    });
  };
  await inspect(documentRow);
  page.once("dialog", (d) => d.accept());
  await page.getByText(/deletion history uncertain/).click();
  await page.getByText(/Include all reviewed items/).click();
  await page.getByText("Confirm merge").click();
  await page.getByText("Merged successfully").waitFor();
  await page.getByText("document (1)", { exact: true }).waitFor();
  await inspect({
    ...documentRow,
    v: { ...documentRow.v, file: "data:application/pdf;base64,JVBERi0x" },
  });
  await expect(page.getByText("Changed fields · file")).toBeVisible();
  await expect(page.getByText(/application\/pdf/)).toHaveCount(0);
  await page.getByText("Reveal changed values").click();
  await expect(
    page.getByText("application/pdf · 5 bytes").first(),
  ).toBeVisible();
  await expect(
    page.getByText("application/pdf · 6 bytes").first(),
  ).toBeVisible();
  expect(await page.locator("#transfer").innerText()).not.toContain("JVBER");
  await expect(page.getByLabel("Use incoming document")).not.toBeChecked();
  await page.getByText("Discard transfer").click();
  await page.evaluate(() => {
    HTMLAnchorElement.prototype.click = () => {};
  });
  await page.getByLabel("Backup passphrase").fill(pass);
  await page.getByText("Export encrypted backup").click();
  await expect(
    page.getByText("Download requested · file unchecked", { exact: true }),
  ).toBeVisible();
  await page.goto("/app");
  await expect(page.getByText("Check exported file")).toBeVisible();
  await page.getByRole("button", { name: /Notifications/ }).click();
  const notices = page.getByRole("dialog", { name: "Notifications" });
  await notices.getByText("Snooze until tomorrow").click();
  await expect(page.getByText("Check exported file")).toHaveCount(1);
  await expect(notices.getByText(/file unchecked/)).toHaveCount(0);
  await notices.getByText("Show snoozed (1)").click();
  await expect(notices.getByText(/file unchecked/)).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("will.matchedFull")),
  ).toBeNull();
});
