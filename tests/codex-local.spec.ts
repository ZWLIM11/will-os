import { test, expect } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { ownerServer, verifier } from "../server/owner.mjs";
import { CodexRoom } from "../server/codex-room.mjs";
import AxeBuilder from "@axe-core/playwright";

test("paired local execution with an offline adapter, review, follow-up, interruption and logout", async ({
  page,
  context,
}) => {
  test.setTimeout(50000);
  const code = randomBytes(18).toString("hex");
  let clock = Date.now(),
    starts = 0,
    exits = 0;
  let dispatch: (type: string, body?: string) => void = () => {};
  const room = new CodexRoom(
    async (
      emit: (type: string, body?: string) => void,
      signal: AbortSignal,
    ) => {
      dispatch = emit;
      signal.addEventListener("abort", () => exits++);
      return {
        model: "offline-test",
        start: async () => {
          starts++;
          emit("ready", "offline-test");
          emit("delta", "A synthetic result\n");
        },
        interrupt: async () => emit("interrupted"),
        close: () => {},
      };
    },
    () => clock,
  );
  const origin = "http://codex.localhost:4288";
  const server = ownerServer(await verifier(code), 4288, () => clock, room);
  try {
    const sent: string[] = [];
    page.on("request", (r) => {
      if (!r.url().startsWith(origin + "/")) sent.push(r.resourceType());
    });
    await page.goto(origin + "/app/lab/codex");
    const perform = () =>
      page.evaluate(
        async () =>
          (
            await fetch("/api/codex", {
              method: "POST",
              headers: {
                "X-Will-Intent": "codex",
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ action: "status" }),
            })
          ).status,
      );
    expect(await perform()).toBe(401);
    await page.getByLabel("Local pairing code").fill(code);
    await page.getByRole("button", { name: "Enter workspace" }).click();
    await expect(page.getByText("Ready for review")).toBeVisible();
    await expect(page).toHaveURL(origin + "/app/lab/codex");
    expect(await perform()).toBe(200);
    expect(
      await page.evaluate(
        async () =>
          (await fetch("/api/codex", { method: "POST", body: "{}" })).status,
      ),
    ).toBe(403);
    const res = await context.request.post("http://127.0.0.1:4288/api/codex", {
      headers: {
        Host: "codex.localhost:4288",
        Origin: "https://other.invalid",
        "X-Will-Intent": "codex",
      },
      data: { action: "status" },
    });
    expect(res.status()).toBe(403);
    await page.getByLabel("Coding prompt").fill("Review fixture");
    const keep = page.waitForEvent("dialog").then((d) => d.dismiss());
    await page
      .getByRole("button", { name: "Review code", exact: true })
      .click();
    await keep;
    await expect(page.getByLabel("Coding prompt")).toHaveValue(
      "Review fixture",
    );
    await page.getByLabel("Attach source text").setInputFiles({
      name: "add.ts",
      mimeType: "text/plain",
      buffer: Buffer.from("const add = 2 + 3;"),
    });
    await page.getByText("Review request").click();
    await expect(
      page.getByText("const add = 2 + 3;", { exact: true }),
    ).toBeVisible();
    expect(starts).toBe(0);
    for (const width of [360, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
    }
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
    const approve = page.getByRole("button", { name: "Approve & run once" });
    await approve.click();
    await expect(page.locator(".codex-reply")).toContainText(
      "A synthetic result",
    );
    dispatch("delta", "<img src='x'>");
    dispatch("completed");
    await expect(page.locator(".codex-reply")).toContainText("<img");
    await expect(page.locator(".codex-reply img")).toHaveCount(0);
    await page.reload();
    await expect(
      page.getByText("Continue conversation", { exact: false }),
    ).toBeVisible();
    clock += 301000;
    await page.getByLabel("Coding prompt").fill("Follow up");
    await page.getByText("Review request").click();
    await approve.click();
    await page.getByLabel("Local pairing code").fill(code);
    await page.getByText("Verify and continue").click();
    await page.getByText("Stop turn").click();
    await expect(page.getByText("Codex confirmed interruption.")).toBeVisible();
    expect(starts).toBe(2);
    await page.getByText("End conversation", { exact: true }).click();
    await expect(page.getByText("Ready for review")).toBeVisible();
    await page.getByLabel("Coding prompt").fill("Disconnect test");
    await page.getByText("Review request").click();
    await page.evaluate(() => {
      const send = window.fetch.bind(window);
      window.fetch = async (url, init) => {
        const reply = await send(url, init);
        if (
          String(url) === "/api/codex" &&
          typeof init?.body === "string" &&
          JSON.parse(init.body).action === "start"
        ) {
          window.fetch = send;
          throw new TypeError("Simulated lost reply");
        }
        return reply;
      };
    });
    await approve.click();
    // The start stub restores fetch when its response arrives. Installing the
    // status stub before that point can silently replace the simulated miss.
    await expect(
      page.getByRole("heading", { name: "Outcome unknown" }),
    ).toBeVisible();
    expect(starts).toBe(3);
    let checks = 0;
    for (let i = 1; i <= 10; i++) {
      await page.route(
        "**/api/codex",
        (route) => {
          const body = route.request().postDataJSON();
          if (body.action === "status" && Object.keys(body).length === 1)
            checks++;
          return i % 2 ? route.abort() : route.fulfill({ status: 400 });
        },
        { times: 1 },
      );
      await page.getByText("Check last turn", { exact: true }).click();
      await expect.poll(() => checks).toBe(i);
      await expect(page.getByText(/Status check unavailable/)).toBeVisible();
      await expect(page.getByText(/No turn started/)).toHaveCount(0);
      await expect(
        page.getByText("Review request", { exact: true }),
      ).toBeDisabled();
      expect(starts).toBe(3);
    }
    await page.evaluate(() => {
      let misses = 2;
      const previous = window.fetch.bind(window);
      window.fetch = async (url, init) => {
        if (
          String(url) === "/api/codex" &&
          typeof init?.body === "string" &&
          JSON.parse(init.body).action === "status"
        ) {
          if (--misses === 0) window.fetch = previous;
          return new Response(JSON.stringify({ job: null }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        return previous(url, init);
      };
    });
    await page.getByText("Check last turn", { exact: true }).click();
    await expect(
      page.getByText(/We cannot confirm whether it ran/),
    ).toBeVisible();
    await expect(
      page.getByText("Review request", { exact: true }),
    ).toBeDisabled();
    expect(starts).toBe(3);
    const held = page.getByLabel("Coding prompt");
    await expect(held).not.toBeEditable();
    await expect(page.getByLabel("Attach source text")).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Review code", exact: true }),
    ).toBeDisabled();
    await held.press("Control+Enter");
    await expect(approve).toHaveCount(0);
    await expect(held).toHaveValue("Disconnect test");
    page.once("dialog", (d) => d.dismiss());
    await page.getByText("Prepare a separate turn").click();
    await page.getByText("Check last turn", { exact: true }).click();
    await expect(
      page.getByText(/We cannot confirm whether it ran/),
    ).toBeVisible();
    const tabs = page.locator(".command-tabs");
    for (const discard of [false, true]) {
      const decision = page
        .waitForEvent("dialog")
        .then((d) => (discard ? d.accept() : d.dismiss()));
      await tabs.getByText("Prompts", { exact: true }).click();
      await decision;
      if (!discard)
        await expect(page.getByLabel("Coding prompt")).toHaveValue(
          "Disconnect test",
        );
    }
    await tabs.getByText("Run Codex", { exact: true }).click();
    await expect(page.getByText(/Turn found/)).toBeVisible();
    await expect(page.getByText("Stop turn")).toBeVisible();
    expect(starts).toBe(3);
    await page.reload();
    await page.getByText("Missing a turn after reload?").click();
    await expect(
      page.getByText(/A new turn could use allowance again/),
    ).toBeVisible();
    for (let i = 0; i < 10; i++) {
      const read = page.waitForRequest(
        (r) => r.url() === origin + "/api/codex",
      );
      await page
        .getByRole("button", { name: "Review recent activity" })
        .click();
      expect((await read).postDataJSON()).toEqual({ action: "status" });
    }
    expect(starts).toBe(3);
    await expect(page.getByText("Stop turn")).toBeVisible();
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL(origin + "/login");
    await expect.poll(() => exits).toBe(2);
    expect(room.current).toBeUndefined();
    expect(sent).toEqual([]);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
test("the demo offers a local handoff without calling a runtime", async ({
  page,
}) => {
  const activity: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("codex.localhost") || r.url().includes("/api/codex"))
      activity.push(r.url());
  });
  await page.goto("/app/lab/codex");
  await page.getByRole("button", { name: "Run Codex" }).click();
  await expect(
    page.getByRole("link", { name: "Open local Command Center" }),
  ).toHaveAttribute("href", "http://codex.localhost:4178/login");
  await expect(page.getByLabel("Coding prompt")).toHaveCount(0);
  await page.getByLabel("Plan only on this device").check();
  await expect(page.getByLabel("Coding prompt")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Run Codex" }).click();
  await expect(page.getByLabel("Coding prompt")).toBeVisible();
  expect(activity).toEqual([]);
});

test("phone planning avoids companion traffic and permits prompt editing", async ({
  browser,
}) => {
  const phone = await browser.newPage({
    userAgent: "Synthetic Mobile",
    hasTouch: true,
    viewport: { width: 375, height: 720 },
  });
  try {
    const calls: string[] = [];
    phone.on("request", (r) => {
      if (/auth\/pc|api\/codex|localhost:41|v1\/codex/.test(r.url()))
        calls.push(r.url());
    });
    await phone.goto("http://127.0.0.1:4273/app/lab/codex");
    await phone.getByRole("button", { name: "Run Codex" }).click();
    await expect(
      phone.getByRole("heading", { name: "Run on your paired Windows PC" }),
    ).toBeVisible();
    await phone.getByLabel("Coding prompt").fill("Phone draft");
    await expect(
      phone.getByRole("button", { name: "Copy prompt" }),
    ).toBeEnabled();
    await phone.getByRole("button", { name: "Save here" }).click();
    await expect(phone.getByText(/Saved in Tasks/)).toBeVisible();
    await expect(
      phone.getByRole("button", { name: "Save here" }),
    ).toBeDisabled();
    expect(calls).toEqual([]);
  } finally {
    await phone.close();
  }
});

test("unsaved plans survive declined project, mode, tab and route changes until explicit save", async ({
  page,
  context,
}) => {
  const requests: string[] = [];
  context.on("request", (r) => {
    if (/auth\/pc|api\/codex|localhost:41|v1\/codex/.test(r.url()))
      requests.push(r.resourceType());
  });
  await page.goto("/app/lab/codex");
  await page.getByRole("button", { name: "Run Codex" }).click();
  const toggle = page.getByLabel("Plan only on this device");
  await toggle.check();
  const text = "Review fictional project · 计划";
  const editor = page.getByLabel("Coding prompt");
  const project = page.getByLabel("Selected project");
  const tabs = page.locator(".command-tabs");
  await editor.fill(text);
  await expect(page.getByText("Unsaved", { exact: true })).toBeVisible();
  for (const attempt of [
    () => project.selectOption("identity"),
    () => toggle.click(),
    () => tabs.getByText("Prompts", { exact: true }).click(),
    () => page.getByRole("link", { name: "Site checks" }).click(),
  ]) {
    const denied = page.waitForEvent("dialog").then((d) => d.dismiss());
    await attempt();
    await denied;
    await expect(editor).toHaveValue(text);
    await expect(project).toHaveValue("will");
    await expect(toggle).toBeChecked();
  }
  const other = await context.newPage();
  try {
    await other.goto("/app/lab/codex");
    await other.getByLabel("Plan only on this device").uncheck();
    await expect(editor).toHaveValue(text);
    await expect(toggle).toBeChecked();
  } finally {
    await other.close();
  }
  await page.bringToFront();
  expect(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
  ).not.toContain(text);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function () {
      IDBObjectStore.prototype.put = put;
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  const save = page.getByRole("button", { name: "Save here" });
  await save.click();
  await expect(page.getByText(/Could not save this plan/)).toBeVisible();
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue(text);
  await save.evaluate((el) => {
    (el as HTMLButtonElement).click();
    (el as HTMLButtonElement).click();
  });
  await expect(page.getByText(/Saved in Tasks/)).toBeVisible();
  await project.selectOption("identity");
  await expect(editor).toHaveValue("");
  await expect(page.getByLabel("Start from a task")).toHaveCount(0);
  await project.selectOption("will");
  const task = page.getByLabel("Start from a task");
  await expect(task.locator("option")).toHaveCount(2);
  await task.selectOption({ index: 1 });
  await expect(editor).toHaveValue(text);
  const allow = page.waitForEvent("dialog").then((d) => d.accept());
  await tabs.getByText("Prompts", { exact: true }).click();
  await allow;
  await expect(editor).toHaveCount(0);
  expect(requests).toEqual([]);
});

test("denied preference storage keeps planning available without contacting the companion", async ({
  page,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => {
    if (/auth\/pc|api\/codex|localhost:41|v1\/codex/.test(r.url()))
      requests.push(r.resourceType());
  });
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "will.codexPlanning")
        throw new DOMException("Disabled", "SecurityError");
      return original.call(this, k, v);
    };
  });
  await page.goto("/app/lab/codex");
  await page.getByRole("button", { name: "Run Codex" }).click();
  await page.getByLabel("Plan only on this device").check();
  await expect(page.getByText(/Mode changed for this view only/)).toBeVisible();
  await expect(page.getByLabel("Coding prompt")).toBeEditable();
  expect(requests).toEqual([]);
});

test("ten dropped starts and reloads never silently send a second request", async ({
  page,
}) => {
  test.setTimeout(65000);
  const code = randomBytes(18).toString("hex");
  const room = new CodexRoom(async () => {
    throw Error("Unexpected adapter");
  }, Date.now);
  const server = ownerServer(await verifier(code), 4288, Date.now, room);
  const actions: string[] = [];
  try {
    await page.route("**/api/codex", async (route) => {
      const body = route.request().postDataJSON();
      actions.push(body.action);
      if (body.action === "start") await route.abort();
      else {
        expect(body).toEqual({ action: "status" });
        await route.fulfill({ json: { job: null } });
      }
    });
    await page.goto("http://codex.localhost:4288/app/lab/codex");
    await page.getByLabel("Local pairing code").fill(code);
    await page.getByRole("button", { name: "Enter workspace" }).click();
    for (let i = 1; i <= 10; i++) {
      await expect(page.getByText("Ready for review")).toBeVisible();
      await page.getByLabel("Coding prompt").fill("Synthetic trial " + i);
      await page.getByText("Review request", { exact: true }).click();
      await page.getByRole("button", { name: "Approve & run once" }).click();
      await expect(
        page.getByRole("heading", { name: "Outcome unknown" }),
      ).toBeVisible();
      await page.getByText("Check last turn", { exact: true }).click();
      await expect(
        page.getByText(/We cannot confirm whether it ran/),
      ).toBeVisible();
      await page.reload();
      await page.getByText("Missing a turn after reload?").click();
      await expect(
        page.getByText(/A new turn could use allowance again/),
      ).toBeVisible();
      const status = page.waitForResponse((r) =>
        r.url().endsWith("/api/codex"),
      );
      await page
        .getByRole("button", { name: "Review recent activity" })
        .click();
      await status;
      await expect(page.getByLabel("Coding prompt")).toHaveValue("");
      expect(actions.filter((a) => a !== "status")).toEqual(
        Array(i).fill("start"),
      );
    }
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
