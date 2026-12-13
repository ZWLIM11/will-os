/** Opt-in only. Never part of npm test, CI, or a production build. */
import { chromium } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ownerServer, verifier } from "../server/owner.mjs";
import { CodexRoom } from "../server/codex-room.mjs";
import { openCodex, runtimeOptions } from "../server/codex-runtime.mjs";

const single = process.argv[2] === "--approved-one-synthetic-fix";
if (
  process.argv.length !== 3 ||
  (!single && process.argv[2] !== "--approved-two-synthetic-turns")
)
  throw Error("Separate authorization required");
const root = mkdtempSync(join(tmpdir(), "will-browser-fixture-"));
execFileSync("git", ["init", "-q", "-b", "synthetic"], {
  ...runtimeOptions(root),
  stdio: "ignore",
});
const name = "fixture.js",
  file = join(root, name),
  content = single
    ? "export const add = (a, b) => a - b;"
    : "export const total = 17 + 25;";
writeFileSync(file, content, { flag: "wx" });
const code = randomBytes(18).toString("hex"),
  project = "Synthetic fixture",
  branch = "synthetic";
const turns = single
  ? [
      [
        "Fix only the incorrect arithmetic operator so add computes addition. Reply with the corrected JavaScript line only, no markdown or explanation. No tools.",
        "export const add = (a, b) => a + b;",
      ],
    ]
  : [
      [
        "Read the attached JavaScript text. Reply only with FIXTURE_ and the value of total, no spaces. No tools.",
        "FIXTURE_42",
      ],
      [
        "Use the same variable from the first message. Reply only with NEXT_ and its value plus 1, no spaces. No tools.",
        "NEXT_43",
      ],
    ];
let submitted = 0,
  stage = "setup",
  browser,
  server;
const room = new CodexRoom(async (emit, signal) => {
  const client = await openCodex((event, value) => {
    if (event === "ready") {
      submitted++;
      console.log("ChatGPT verified. Sending synthetic turn", submitted);
    }
    emit(event, value);
  }, signal);
  const start = client.start;
  return {
    ...client,
    start: async (text) => {
      if (
        submitted >= turns.length ||
        text !==
          JSON.stringify({
            project,
            branch,
            request: turns[submitted][0],
            files: submitted === 0 ? [{ name, text: content }] : [],
          })
      )
        throw Error("Unapproved fixture");
      return start(text);
    },
  };
});
try {
  server = ownerServer(await verifier(code), 4289, Date.now, room);
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  const origin = "http://codex.localhost:4289";
  await page.route("**/*", (route) =>
    route
      .request()
      .url()
      .startsWith(origin + "/")
      ? route.continue()
      : route.abort(),
  );
  page.setDefaultTimeout(12000);
  stage = "pair";
  await page.goto(origin + "/login");
  await page.getByLabel("Local pairing code").fill(code);
  await page.getByRole("button", { name: "Enter workspace" }).click();
  await page.getByText("Ready for review").waitFor();
  stage = "create synthetic project";
  await page.getByRole("button", { name: "Projects", exact: true }).click();
  await page.getByText("Add coding project").click();
  const form = page.locator('form[data-kind="codexProject"]');
  await form.getByLabel("Title").fill(project);
  await form.getByLabel("Branch", { exact: true }).fill(branch);
  await form.getByText("Save record").click();
  await page.getByLabel("Selected project").selectOption({ label: project });
  await page.getByRole("button", { name: "Run Codex" }).click();
  for (const [i, [prompt, expected]] of turns.entries()) {
    stage = "review";
    await page.getByLabel("Coding prompt").fill(prompt);
    if (!i) await page.getByLabel("Attach source text").setInputFiles(file);
    await page.getByText("Review request").click();
    if (!i) await page.getByText(content).waitFor();
    stage = "submit";
    await page.getByText("Approve & run once").click();
    await page
      .getByText("Turn " + (i + 1) + " / 8", { exact: false })
      .waitFor();
    await page
      .locator(".codex-live h2[aria-live]")
      .filter({
        hasText:
          /^(Completed|Failed|Unconfirmed|Interrupted|Limit reached|Cancelled|Disconnected)$/,
      })
      .waitFor({ timeout: 130000 });
    const job = room.current;
    console.log(
      "Synthetic result",
      job?.status,
      job?.note,
      "events",
      job?.deltas,
    );
    stage = "verify";
    if (
      job?.status !== "Completed" ||
      job.text.trim() !== expected ||
      job.count !== i + 1 ||
      !job.deltas
    )
      throw Error();
    await page.locator(".codex-reply").filter({ hasText: expected }).waitFor();
    console.log("Browser matched synthetic result", i + 1);
  }
  stage = "cleanup";
  await page.getByText("End conversation", { exact: true }).click();
  await page.getByText("Ready for review").waitFor();
  if (room.current || readFileSync(file, "utf8") !== content) throw Error();
  console.log("Conversation cleared and fixture intact.");
} catch {
  console.error(
    "Stopped at",
    stage,
    "submitted",
    submitted,
    "No automatic retry.",
  );
  process.exitCode = 1;
} finally {
  room.reset();
  await browser?.close();
  server?.closeAllConnections();
  server?.close();
}
