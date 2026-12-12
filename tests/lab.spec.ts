import { test, expect } from "@playwright/test";
test("worker tools and API boundaries", async ({ page }) => {
  await page.goto("/app/lab/developer");
  const source = page.getByRole("textbox", { name: "Source", exact: true });
  for (const [op, s, result] of [
    ["JSON", "{", "Invalid input"],
    ["Minify", '{ "ok":true }', '{"ok":true}'],
    ["SQL", "select a from b", "from"],
    ["Encode", "世界", "5LiW55WM"],
    ["Decode", "5LiW55WM", "世界"],
    ["Regex", "abc", "abc"],
  ]) {
    await page.getByLabel("Operation").selectOption(op);
    await source.fill(s);
    if (op === "Regex") await page.getByLabel("Pattern").fill("a.c");
    await page.getByText("Run locally").click();
    await expect(page.getByRole("status").first()).toContainText(result, {
      ignoreCase: true,
    });
  }
  page.on("dialog", (d) => d.accept());
  await page.getByText("Review & send").click();
  await expect(page.getByRole("status").last()).toContainText("200");
  await page.getByLabel("Request URL").fill("https://invalid.example");
  await page.getByText("Review & send").click();
  await expect(page.getByRole("status").last()).toContainText("Blocked");
});
test("live local monitor and persistent career record", async ({ page }) => {
  await page.goto("/app/lab/projects");
  await page.getByText("Check now").click();
  await expect(page.getByRole("status")).toContainText("HTTP 200");
  await page.goto("/app/work/career");
  await page.getByText("Add career record").click();
  await page.getByLabel("Title").fill("Skill 1");
  await page.getByText("Save record").click();
  await page.getByText("Include in résumé").click();
  await page.getByText("Compile selection").click();
  await expect(page.getByLabel("Resume draft")).toHaveValue(/Skill 1/);
});
