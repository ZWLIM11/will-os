import { test, expect } from "@playwright/test";
test("weekly selection and annual coverage respect exclusions on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/app");
  await page.getByRole("button", { name: "Task", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByLabel("Title")
    .fill("Synthetic reflection");
  await page.getByText("Save task").click();
  await expect(page.getByText("Task saved.")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByText("Undo completion")).toBeVisible();
  await page.getByText("Review today in Journal").click();
  await page.getByText(/^Weekly review ·/).click();
  await expect(page.getByLabel(/Task · Synthetic reflection/)).toHaveCount(0);
  await page.getByText("Show weekly sources").click();
  await page.getByLabel(/Task · Synthetic reflection/).check();
  await page.getByText("Preview weekly review (1)").click();
  await expect(page.getByLabel("Editable report")).toHaveValue(
    /Synthetic reflection/,
  );
  await page.goto("/app/life/analytics");
  await page.getByRole("button", { name: "Annual", exact: true }).click();
  await expect(page.getByText(/1 of 12 months/)).toBeVisible();
  await page.getByText("Summary categories").click();
  await page.getByLabel("Tasks", { exact: true }).uncheck();
  await expect(page.getByText(/0 of 12 months/)).toBeVisible();
  await expect(page.getByText("Tasks done")).toHaveCount(0);
  await page.getByLabel("Tasks", { exact: true }).check();
  await page.getByRole("button", { name: /Open .* · 1 record$/ }).click();
  await expect(
    page.getByRole("heading", { name: /Monthly summary/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
test("in-app reminders support snooze, independent preferences and local midnight", async ({
  page,
}) => {
  const now = new Date("2026-12-15T15:58:00Z");
  await page.clock.install({ time: now });
  await page.goto("/app");
  const bell = page.getByRole("button", { name: /Notifications/ });
  await bell.click();
  const dialog = page.getByRole("dialog", { name: "Notifications" });
  await dialog.getByText("Notification preferences").click();
  await dialog.getByLabel("Look ahead").selectOption("14");
  await expect(dialog.getByText(/through 2026-12-29/)).toBeVisible();
  await dialog.getByLabel("Renewals", { exact: true }).uncheck();
  await expect(dialog.getByLabel("Warranty deadlines")).toBeChecked();
  await dialog.getByText("Snooze until tomorrow").click();
  await expect(dialog.getByText("Show snoozed (1)")).toBeVisible();
  await expect(
    dialog.getByText(/This browser has no local records/),
  ).toHaveCount(0);
  await page.clock.fastForward(181000);
  await expect(
    dialog.getByText(/This browser has no local records/),
  ).toBeVisible();
});

test("simulated calendar selection is tab-only, masked on Overview and revocable without egress", async ({
  page,
}) => {
  const sent: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://127.0.0.1:4273/")) sent.push(r.url());
  });
  page.on("dialog", (d) => d.accept());
  await page.goto("/app/life/calendar");
  await page.getByText(/Google Calendar/).click();
  await page.getByText("Simulate consent").click();
  await page.getByLabel(/Sample planning session/).check();
  await page.getByText("View selected events in Overview").click();
  const feed = page.getByRole("region", { name: "Selected calendar events" });
  await expect(feed).toContainText("Private event");
  await expect(feed).not.toContainText("Sample planning");
  await page.getByRole("button", { name: /^(Show|Hide) previews$/ }).click();
  await expect(feed).toContainText("Sample planning session");
  await expect(feed).not.toContainText("Sample check-in");
  await feed.getByText("Manage calendar events").click();
  await page.getByText(/Google Calendar/).click();
  await page.getByText("Revoke simulation").click();
  await expect(page.getByText(/Sample planning/)).toHaveCount(0);
  await page.getByText("Simulate consent").click();
  await page.reload();
  await expect(page.getByText(/Google Calendar · Disconnected/)).toBeVisible();
  expect(sent).toEqual([]);
});
