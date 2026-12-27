import { test, expect } from "@playwright/test";
test("daily captures persist, recover opted-in drafts and support undo", async ({
  page,
}) => {
  await page.goto("/app/settings");
  await page.getByLabel(/Keep the latest/).check();
  const open = () =>
    page.getByRole("button", { name: "Quick capture" }).click();
  await open();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill("Write synthetic recap");
  await page.reload();
  await open();
  await dialog.getByText("Recover task draft").click();
  await dialog.getByText("Save task").click();
  await expect(dialog.getByRole("status")).toHaveText("Task saved.");
  await page.keyboard.press("Escape");
  await page.goto("/app");
  await expect(page.getByText("0 of 1 complete today")).toBeVisible();
  await expect(page.getByText("Write synthetic recap")).toHaveCount(0);
  await page.getByRole("button", { name: /^(Show|Hide) previews$/ }).click();
  await expect(page.getByText(/Write synthetic recap/)).toBeVisible();
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByText("1 of 1 complete today")).toBeVisible();
  await page.getByRole("button", { name: "Expense", exact: true }).click();
  await dialog.getByLabel("Title").fill("Lunch");
  await dialog.getByLabel("Amount").fill("3.05");
  await dialog.getByText("Save expense").click();
  await expect(dialog.getByRole("status")).toHaveText("Expense saved here.");
  await dialog.getByText("Undo save").click();
  await expect(dialog.getByRole("status")).toHaveText("Save undone.");
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByText("RM 0.00", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Today · RM 0.00", { exact: true }),
  ).toBeVisible();
});

test("recurrence creates one successor and note history restores an edit", async ({
  page,
}) => {
  await page.goto("/app/life/calendar");
  await page.getByText("Add task").click();
  const form = page.locator("form[data-kind=agenda]");
  await form.getByLabel("Title").fill("Synthetic weekly");
  await form
    .getByRole("combobox", { name: "Repeat", exact: true })
    .selectOption("Weekly");
  await form.getByText("Save record").click();
  await page.getByText("Complete", { exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Synthetic weekly" }),
  ).toHaveCount(2);
  await page.goto("/app/vault");
  await page.getByText("Add note", { exact: true }).click();
  const note = page.locator("form[data-kind=note]");
  await note.getByLabel("Title").fill("Practice");
  await note.getByLabel("Markdown").fill("Original text");
  await note.getByText("Save record").click();
  await page.getByText("Edit", { exact: true }).click();
  await note.getByLabel("Markdown").fill("New text");
  await note.getByText("Save record").click();
  await page.getByText(/Revision history/).click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Restore text").click();
  await page.reload();
  await expect(
    page.getByText("Original text", { exact: true }).first(),
  ).toBeVisible();
});

test("palette, profile pins, alerts and silver theme", async ({ page }) => {
  await page.goto("/app");
  await expect(
    page.getByRole("heading", { level: 1, name: "Today" }),
  ).toBeVisible();
  await page.keyboard.press("Control+k");
  await page
    .getByRole("textbox", { name: "Search", exact: true })
    .fill("Add journal");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Capture type")).toHaveValue("Journal");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /Notifications/ }).click();
  await page.getByText("Mark read").first().click();
  await page.getByText("Dismiss", { exact: true }).first().click();
  await expect(page.getByText("All caught up.")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/app/settings");
  await page.getByLabel("Theme").selectOption("Silver");
  await page.getByLabel("Pin app", { exact: true }).click();
  await page.goto("/app");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "Silver");
  await expect(page.locator(".chip").first()).toContainText("Settings");
});

test("Codex Level A project scope, safe progress, task and template persistence without egress", async ({
  page,
  baseURL,
}) => {
  const remote: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL!)) remote.push(r.resourceType());
  });
  await page.goto("/app/lab/codex");
  await page.getByText("Add coding task").click();
  const form = page.locator("form[data-kind=codexTask]");
  await form.getByLabel("Title").fill("Synthetic ticket");
  await form.getByLabel("Requested work").fill("Run a test");
  await form.getByText("Save record").click();
  await expect(page.getByText("Synthetic ticket")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Synthetic ticket")).toBeVisible();
  await page.getByLabel("Selected project").selectOption("identity");
  await expect(page.getByText("Synthetic ticket")).toHaveCount(0);
  await page.getByLabel("Selected project").selectOption("will");
  await page.getByRole("button", { name: "Progress", exact: true }).click();
  await page.getByLabel("Revision or source").fill("test-revision");
  await page.getByLabel("Import project document").setInputFiles({
    name: "PROGRESS.md",
    mimeType: "text/markdown",
    buffer: Buffer.from(
      "**Local brief** ![blocked](https://example.invalid/a.png) <script>bad()</script>",
    ),
  });
  await page.getByText("PROGRESS.md", { exact: true }).click();
  await expect(page.getByText("Local brief")).toBeVisible();
  await expect(page.locator(".reading img,.reading script")).toHaveCount(0);
  await page.getByRole("button", { name: "Prompts", exact: true }).click();
  await page
    .getByRole("combobox", { name: "Template", exact: true })
    .selectOption("1");
  await expect(page.locator("pre")).toContainText(
    "WILL_OS_V2_ENHANCEMENT_PLAN.md",
  );
  await page.getByText("Save template copy").click();
  await expect(page.getByText("Saved a local copy.")).toBeVisible();
  await page.getByRole("button", { name: "Tasks", exact: true }).click();
  await page.screenshot({ path: "test-results/codex.png", fullPage: true });
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  expect(remote).toEqual([]);
});

test("inventory, media progress, manual coordinates and summaries stay local", async ({
  page,
  baseURL,
}) => {
  const sent: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith(baseURL!)) sent.push(r.resourceType());
  });
  await page.goto("/app/life/media");
  await page.getByText("Add media item").click();
  await page.getByLabel("Title").fill("Practice book");
  await page
    .getByRole("combobox", { name: "Format", exact: true })
    .selectOption("Book");
  await page.getByLabel("Progress", { exact: true }).fill("12");
  await page.getByLabel("Total units").fill("100");
  await page.getByText("Save record").click();
  await expect(page.getByText("Practice book")).toBeVisible();
  await page.goto("/app/life/inventory");
  await page.getByRole("button", { name: /^(Show|Hide) previews$/ }).click();
  await page.getByText("Add possession").click();
  await page.getByLabel("Title").fill("Fixture camera");
  await page.getByLabel("Purchase price").fill("32.20");
  await page.getByText("Save record").click();
  await expect(page.getByText(/RM 32.20 in/)).toBeVisible();
  await page.goto("/app/life/places");
  await page.getByText("Add visit").click();
  await page.getByLabel("Title").fill("Fixture cafe");
  await page.getByLabel(/Latitude/).fill("1.5");
  await page.getByLabel(/Longitude/).fill("45");
  await page.getByText("Save record").click();
  await expect(page.locator(".places circle")).toHaveCount(1);
  await page.reload();
  await expect(page.locator(".places circle")).toHaveCount(1);
  await page.goto("/app/life/analytics");
  await page.getByText("Annual", { exact: true }).click();
  await expect(page.getByText(/Annual Wrapped/)).toBeVisible();
  expect(sent).toEqual([]);
});

test("a paid subscription advances its date and logs one expense", async ({
  page,
}) => {
  await page.goto("/app/life/finance");
  await page.getByLabel("Privacy mode").uncheck();
  await page.getByText("Add entry").click();
  const f = page.locator("form[data-kind=finance]");
  await f.getByLabel("Title").fill("Fixture renewal");
  await f.getByLabel("Date", { exact: true }).fill("2026-01-31");
  await f
    .getByRole("combobox", { name: "Type", exact: true })
    .selectOption("Subscription");
  await f.getByLabel("Amount /").fill("8.75");
  await f.getByLabel(/Renewal cycle/).fill("Monthly");
  await f.getByText("Save record").click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Record paid renewal").click();
  await expect(page.getByText(/2026-02-28 · Subscription/)).toBeVisible();
  await expect(page.getByText(/2026-01-31 · Expense/)).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "RM -8.75", exact: true }),
  ).toBeVisible();
});

test("custom sheet pipeline reopens without retaining any source rows", async ({
  page,
}) => {
  await page.goto("/app/work/data-studio");
  await page.getByLabel("Paste table").fill("Name,Category\nSample,Demo");
  await page.getByText("Preview paste").click();
  await page.getByText("Preview append").click();
  await page.getByText("Apply preview").click();
  await page.getByText("Cleaning workflow").click();
  await page
    .getByRole("combobox", { name: "Transform", exact: true })
    .selectOption("uppercase");
  await page.getByText("Add step", { exact: true }).click();
  await page.getByLabel("Workflow name").fill("Practice uppercase");
  await page.getByText("Save workflow", { exact: true }).click();
  await page.getByText("Preview workflow").click();
  await expect(page.getByLabel("Name row 1")).toHaveValue("Sample");
  await page.getByText("Apply preview").click();
  await expect(page.getByLabel("Name row 1")).toHaveValue("SAMPLE");
  await page.reload();
  await page.getByText("Cleaning workflow").click();
  await page.getByText("Use Practice uppercase").click();
  await expect(page.getByLabel("Name row 1")).toHaveCount(0);
});
