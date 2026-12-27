import { it, expect, vi } from "vitest";
import { apps, validate } from "../src/app/registry";
import { identity } from "../src/identity";
import { protect } from "../server/access.mjs";
import { generateKeyPair, SignJWT } from "jose";
it("rejects duplicate routes and unapproved links", () => {
  expect(() => validate([...apps, apps[0]], identity.url)).toThrow();
  expect(() => validate(apps, "https://example.org")).toThrow();
});
it("requires signed owner identity on private routes", async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const config = {
    issuer: "https://test.cloudflareaccess.com",
    host: "private.invalid",
    audience: "app",
    owner: "owner@example.invalid",
  };
  const gate = protect(config, { fetch: () => new Response("OK") }, publicKey);
  const token = (email: string, exp = "2m") =>
    new SignJWT({ email })
      .setProtectedHeader({ alg: "RS256" })
      .setSubject("user")
      .setIssuer(config.issuer)
      .setAudience(config.audience)
      .setExpirationTime(exp)
      .sign(privateKey);
  const check = async (value = "", host = config.host, path = "/app") =>
    (
      await gate(
        new Request("https://" + host + path, {
          headers: { "Cf-Access-Jwt-Assertion": value },
        }),
      )
    ).status;
  expect(await check()).toBe(403);
  expect(await check(await token("other"))).toBe(403);
  expect(await check(await token(config.owner, "-1h"))).toBe(403);
  const valid = await token(config.owner);
  expect(await check(valid, "alt.invalid")).toBe(403);
  expect(await check(valid)).toBe(200);
  expect(await check(valid, config.host, "/api")).toBe(404);
});
import { sen, net } from "../src/modules/money";
import { safeCell } from "../src/database/store";
import { day } from "../src/app/prefs";
import { seal, unseal } from "../src/database/crypto";
it("tracks sen and calendar boundaries", () => {
  expect(sen("0.1") + sen("1.02")).toBe(112);
  expect(() => sen("1.223")).toThrow();
  expect(
    net({
      type: "Salary",
      amount: "100",
      fixed: "20",
      variable: "5",
      deductions: "3",
    }),
  ).toBe(12200);
  expect(day(new Date("2026-01-01T16:01Z"), "Asia/Kuala_Lumpur")).toBe(
    "2026-01-02",
  );
  expect(safeCell(" =x")).toBe("' =x");
});
it("rejects invalid backup passphrases", async () => {
  const file = await seal([], "example demo salt");
  await expect(unseal(file, "different demo salt")).rejects.toThrow();
});
import { compare, clean, valid, column } from "../src/modules/transform";
it("normalizes, validates and compares keys", () => {
  const c = { ...column("date"), type: "Date", required: true };
  expect(clean(" 12/11/2025 ", c)).toBe("2025-11-12");
  expect(valid("2025-02-29", c)).toBe(false);
  expect(valid("", c)).toBe(false);
  expect(compare([["A", "1"], ["B"]], [["A", "2"], ["C"]], 0)).toEqual({
    added: [["C"]],
    missing: [["B"]],
    changed: [["A", "1"]],
  });
});
import { approved } from "../src/modules/Projects";
it("allows clean project links only", () => {
  expect(approved("https://github.com/a/b", "github.com")).toBe(true);
  expect(approved("https://github.com.evil.invalid", "github.com")).toBe(false);
  expect(approved("https://github.com/?token=abc", "github.com")).toBe(false);
});
import { googleClient, scope } from "../src/modules/Calendar";
import {
  centered,
  cropPhoto,
  dimensions,
  frames,
  initial,
  moveCrop,
} from "../src/modules/story";
it("uses read-only Google scope, handles denial and revocation", async () => {
  let revoked = false;
  const client = googleClient(
    {
      authorize: async (s) => {
        expect(s).toBe(scope);
        return "mock";
      },
      revoke: async () => {
        revoked = true;
      },
    },
    async () => Response.json({ items: [] }),
  );
  expect(await client.list()).toEqual([]);
  await client.revoke();
  expect(revoked).toBe(true);
  await expect(
    googleClient({ authorize: async () => "", revoke: async () => {} }).list(),
  ).rejects.toThrow();
});
it("keeps an off-centre pinch anchored and bounds the crop to the photo", () => {
  const bitmap = { width: 900, height: 600 } as ImageBitmap;
  const image = { bitmap, crop: centered };
  const story = { ...initial, images: [image, image] };
  const frame = [10, 20, 600, 600];
  const origin = { x: 160, y: 170 };
  const pinch = moveCrop(story, 0, frame, origin, origin, 2);
  // The same source point (300, 150) is under the fingers at both scales.
  expect(pinch).toEqual({ x: 37.5, y: 25, zoom: 200 });
  const edited = cropPhoto(story, 0, pinch);
  expect(edited.images[1]).toBe(image);
  expect(story.images[0].crop).toEqual(centered);
  expect(moveCrop(edited, 0, frame, origin, { x: 3000, y: -3000 }, 4)).toEqual({
    x: 0,
    y: 100,
    zoom: 300,
  });
  expect(moveCrop(edited, 0, frame, origin, origin, 0.1).zoom).toBe(100);
  const all = cropPhoto(edited, -1, { zoom: 180 });
  expect(all.images.map((i) => i.crop)).toEqual([
    { ...pinch, zoom: 180 },
    { ...centered, zoom: 180 },
  ]);
});
it("limits tall copies to 4096 pixels while preserving the source aspect ratio", () => {
  const bitmap = { width: 600, height: 4800 } as ImageBitmap;
  expect(
    dimensions({
      ...initial,
      layout: "Resize",
      images: [{ bitmap, crop: centered }],
    }),
  ).toEqual({ width: 512, height: 4096 });
});
it("makes a double-height first frame", () => {
  const f = frames(3, 1080, 1920, 0, "Hero");
  expect(f[0][3]).toBe(960);
  expect(f[2][1]).toBe(1440);
});
import { summary, intent, interval } from "../src/modules/Companion";
import { reconcile, type Row } from "../src/database/store";
import { extract } from "../src/modules/Intelligence";
it("checks restrictive intents and weekly boundaries", () => {
  expect(intent("delete everything").type).toBe("unknown");
  expect(intent("remind me to test").value).toBe("test");
  expect(interval("2026-01-01", "Week")).toEqual(["2025-12-29", "2026-01-04"]);
  expect(extract("One test. Two.")).toBe("One test. Two.");
});
it("reports and reconciles actual entries without deleting unmatched ones", () => {
  const a: Row = {
    id: "one",
    kind: "agenda",
    updated: "now",
    v: { title: "A", status: "Done", date: "2026-01-01" },
  };
  expect(summary([a], "2026-01-01", "2026-01-31")).toContain("Completed 1");
  const b = { ...a, v: { ...a.v, title: "B" } },
    c = { ...a, id: "two" };
  expect(reconcile([a], [b, c])).toEqual({ conflicts: [b], additions: [c] });
  expect(reconcile([a], []).conflicts).toEqual([]);
});
import { askLocal } from "../src/modules/model";
import { snapshot } from "../src/database/store";
import worker from "../server/worker.mjs";
it("rejects malformed restore rows and unknown versions", () => {
  const fixture = {
    version: 1,
    created: new Date().toISOString(),
    rows: [
      {
        id: crypto.randomUUID(),
        kind: "finance",
        updated: new Date().toISOString(),
        v: {
          date: "2026-01-01",
          title: "Example",
          type: "Income",
          amount: "12.34",
        },
      },
    ],
  };
  expect(snapshot.safeParse(fixture).success).toBe(true);
  expect(snapshot.safeParse({ ...fixture, version: 2 }).success).toBe(false);
  fixture.rows[0].v.amount = "NaN";
  expect(snapshot.safeParse(fixture).success).toBe(false);
});
it("fails closed without staging config", async () => {
  const res = await worker.fetch(
    new Request("https://private.invalid/app"),
    {},
  );
  expect(res.status).toBe(503);
});
it("only runs an available local model and frees the session", async () => {
  let opened = false,
    closed = false;
  const provider = {
    availability: async () => "downloadable",
    create: async () => {
      opened = true;
      return {
        prompt: async (s: string) => s,
        destroy: () => {
          closed = true;
        },
      };
    },
  };
  const signal = new AbortController().signal;
  await expect(askLocal("sample", signal, provider)).rejects.toThrow();
  expect(opened).toBe(false);
  expect(
    await askLocal("sample", signal, {
      ...provider,
      availability: async () => "available",
    }),
  ).toBe("sample");
  expect(closed).toBe(true);
});
import { googleConsent } from "../src/modules/google";
it("requests a single calendar scope and verifies provider responses", async () => {
  const consent = googleConsent("synthetic", {
    initTokenClient: (options) => ({
      requestAccessToken: () =>
        options.callback({ scope: options.scope, access_token: "mock" }),
    }),
    revoke: (_, done) => done({ successful: true }),
  });
  await expect(consent.authorize("different")).rejects.toThrow();
  expect(await consent.authorize(scope)).toBe("mock");
  await consent.revoke("mock");
});

import { pbkdf2Sync, randomBytes } from "node:crypto";
import { derive, verifyPasswordRuntime } from "../server/password.mjs";
it("matches the previous 600,000-round verifier for non-ASCII phrases and hex salts", () => {
  const phrase = "山と海-" + randomBytes(26).toString("hex");
  const salt = randomBytes(24).toString("hex");
  const expected = pbkdf2Sync(phrase, salt, 600_000, 32, "sha256").toString(
    "hex",
  );
  expect(derive(phrase, salt)).toBe(expected);
  expect(verifyPasswordRuntime).not.toThrow();
}, 15000);

import { Sessions } from "../server/sessions.mjs";
it("rotates credentials, never extends absolute sign-in and ignores passive checks", () => {
  const hour = 3600000;
  for (const days of [1, 30]) {
    let clock = 100000000;
    const book = new Sessions([], undefined, () => clock);
    let { token } = book.login("", days === 30, "Test device");
    const end = clock + days * 24 * hour;
    expect(book.info(token).absolute).toBe(end);
    expect(JSON.stringify(book.records)).not.toContain(token);
    for (let i = 1; i < days * 24; i++) {
      clock += hour;
      const next = book.activity(token);
      expect(next.seconds).toBeLessThanOrEqual((end - clock) / 1000);
      expect(book.find(token)).toBeUndefined();
      expect(book.activity(token).error).toBe(401);
      token = next.token!;
      expect(book.info(token).absolute).toBe(end);
    }
    clock = end;
    expect(book.info(token).expires).toBe(0);
    const login = book.login("", true);
    clock += hour;
    expect(book.info(login.token).expires).toBe(clock + hour);
    clock += hour;
    expect(book.activity(login.token).error).toBe(401);
  }
});
it("invalidates prior tokens on sign-in, privilege change, device revocation and logout", () => {
  const book = new Sessions();
  const first = book.login(""),
    second = book.login(first.token);
  expect(book.find(first.token)).toBeUndefined();
  const other = book.login(""),
    third = book.login("");
  const renewed = book.confirm(second.token, book.info(other.token).id);
  expect(book.find(other.token)).toBeUndefined();
  expect(book.find(second.token)).toBeUndefined();
  if ("error" in renewed) throw Error("Rotation failed");
  const latest = book.confirm(renewed.token, "others");
  if ("error" in latest) throw Error("Revoke all failed");
  expect(book.find(third.token)).toBeUndefined();
  expect(book.find(latest.token)).toBeTruthy();
  book.logout(latest.token);
  expect(book.find(latest.token)).toBeUndefined();
});

import { nextDue } from "../src/modules/tasks";
import { pipeline } from "../src/modules/transform";
it("clamps monthly tasks and supports leap days", () => {
  expect(nextDue("2024-01-31", "Monthly")).toBe("2024-02-29");
  expect(nextDue("2024-02-29", "Yearly")).toBe("2025-02-28");
  expect(nextDue("2026-12-31", "Weekly")).toBe("2027-01-07");
});
it("applies typed steps without mutating source rows", () => {
  const rows = [[" a "]];
  expect(
    pipeline(
      rows,
      [{ name: "Item", type: "Text", fallback: "", required: false }],
      [
        { op: "trim", index: 0 },
        { op: "uppercase", index: 0 },
      ],
    ),
  ).toEqual([["A"]]);
  expect(rows[0][0]).toBe(" a ");
  expect(() => pipeline(rows, [], [{ op: "uppercase", index: 2 }])).toThrow();
});

import { redact, validProject, expand } from "../src/modules/codexModel";
it("constrains local coding records and limits prompt expansion", () => {
  expect(
    validProject({ repo: "https://github.com.evil.invalid/org/repo" }),
  ).toBe(false);
  expect(validProject({ branch: "../../bad" })).toBe(false);
  expect(redact("Authorization: " + "test fixture")).not.toContain("fixture");
  expect(
    expand("{project}/{branch}/{finance}", {
      project: "demo",
      branch: "main",
      finance: "hidden",
    }),
  ).toBe("demo/main/{finance}");
});

import { decision, outcome, permits, inside } from "../scripts/codex-probe.mjs";
it("simulates permission, traversal and provider boundaries without starting Codex", () => {
  const root = process.cwd();
  const allowed = {
    sandbox: { type: "readOnly", networkAccess: false },
    modelProvider: "openai",
    approvalPolicy: "on-request",
    cwd: root,
  };
  expect(permits(allowed, root)).toBe(true);
  expect(
    permits({ ...allowed, sandbox: { type: "workspaceWrite" } }, root),
  ).toBe(false);
  expect(() => inside(root, "..")).toThrow();
  expect(decision("item/commandExecution/requestApproval")).toEqual({
    decision: "decline",
  });
  expect(decision("item/fileChange/requestApproval")).toEqual({
    decision: "decline",
  });
  expect(decision("unknown")).toBeNull();
  expect(outcome("interrupted", true)).toBe("Interrupted");
  expect(outcome("lost", false)).toBe("Failed");
  expect(outcome("completed", true)).toBe("Completed");
});

it("protects mixed V1 and new records from altered ciphertext", async () => {
  const t = new Date().toISOString(),
    record = { id: crypto.randomUUID(), updated: t };
  const input = snapshot.parse({
    created: t,
    version: 1,
    rows: [
      {
        ...record,
        kind: "agenda",
        v: { date: "2026-01-01", title: "Test", status: "Open" },
      },
      {
        ...record,
        id: crypto.randomUUID(),
        kind: "learning",
        v: { title: "Session", date: "2026-01-01", minutes: "45" },
      },
    ],
  });
  const phrase = crypto.randomUUID(),
    file = await seal(input.rows, phrase);
  expect((await unseal(file, phrase)).rows).toEqual(input.rows);
  const bytes = new Uint8Array(await file.arrayBuffer());
  bytes[31] ^= 1;
  await expect(unseal(new Blob([bytes]), phrase)).rejects.toThrow();
});
it("rejects malformed private coordinates, media and documents on restore", () => {
  for (const [kind, v] of [
    ["place", { lat: "200", lon: "1" }],
    ["receipt", { file: "data:text/plain;base64,QQ==" }],
    ["media", { status: "Completed", rating: "8" }],
    ["codexDoc", { title: "unrelated.txt", project: "will", body: "unknown" }],
  ] as const) {
    expect(
      snapshot.safeParse({
        version: 1,
        created: new Date().toISOString(),
        rows: [
          {
            kind,
            id: crypto.randomUUID(),
            updated: new Date().toISOString(),
            v: { date: "2026-01-02", title: "Sample", ...v },
          },
        ],
      }).success,
    ).toBe(false);
  }
});

import { imageSchema } from "../src/database/crypto";
import { planRecovery } from "../src/database/recovery";
it("requires authenticated category coverage and rejects unsupported, oversized or broken references", async () => {
  const created = new Date().toISOString();
  const revision: Row = {
    id: crypto.randomUUID(),
    kind: "revision",
    updated: created,
    v: {
      title: "fixture",
      source: crypto.randomUUID(),
      body: "text",
      date: "2026-12-14",
    },
  };
  const image = {
    version: 2 as const,
    coverage: ["revision" as const],
    rows: [revision],
    created,
  };
  expect(planRecovery([], image, ["revision"], []).writes).toEqual([]);
  expect(
    planRecovery(
      [],
      image,
      ["revision"],
      [],
      false,
      [],
      undefined,
      new Set([revision.id]),
    ).errors,
  ).toHaveLength(1);
  expect(() => planRecovery([], image, [], [], true)).toThrow();
  for (const bad of [
    { version: 3 },
    { coverage: ["finance"] },
    { coverage: ["revision", "revision"] },
    { rows: [revision, revision] },
    { created: "tomorrow" },
  ])
    expect(imageSchema.safeParse({ ...image, ...bad }).success).toBe(false);
  await expect(
    unseal(new Blob(["bad"]), "synthetic-test-pass"),
  ).rejects.toThrow();
  await expect(
    unseal({ size: 50000045 } as Blob, "synthetic-test-pass"),
  ).rejects.toThrow();
});

import { report as journalReport } from "../src/modules/Journal";
import { completed, sourcesFor } from "../src/modules/activity";
import { day as localDay } from "../src/app/prefs";
it("uses local midnight and inclusive Monday weeks across a year without leaking unrelated records", () => {
  const date = "2027-01-01";
  const make = (kind: Row["kind"], d: string, title: string): Row => ({
    id: crypto.randomUUID(),
    kind,
    updated: new Date().toISOString(),
    v: { date: d, title },
  });
  expect(localDay(new Date("2026-12-31T16:00:00Z"), "Asia/Kuala_Lumpur")).toBe(
    date,
  );
  const records = [
    make("journal", "2026-12-28", "Monday"),
    make("journal", "2027-01-03", "Sunday"),
    make("journal", "2027-01-04", "After"),
    ...(["finance", "codexTask", "photo", "template"] as const).map((k) =>
      make(k, date, "Private"),
    ),
  ];
  const week = journalReport(records, date, 1, true);
  expect(week).toContain("周报");
  expect(week).toContain("Monday");
  expect(week).toContain("Sunday");
  expect(week).not.toMatch(/After|Private/);
  const month = journalReport(records, date, 2, false);
  expect(month).not.toMatch(/Monday|Private/);
  expect(month).toContain("After");
  const task = make("agenda", "2026-12-31", "Overdue");
  task.v.status = "Done";
  task.v.completedOn = date;
  const all = [
    ...records,
    task,
    make("learning", date, "Lesson"),
    make("note", date, "Text"),
  ];
  expect(completed(all, date, date)).toEqual([task]);
  expect(sourcesFor(all, date).map((s) => s.kind)).toEqual([
    "agenda",
    "learning",
    "note",
  ]);
});

import { bridgeVersion, pcClient } from "../src/modules/pcClient";
it("recognizes both v1 responses and rejects mismatched PC protocols", () => {
  expect(bridgeVersion({ protocol: 1 })).toBe("v1");
  expect(bridgeVersion({})).toContain("legacy");
  expect(() => bridgeVersion({ protocol: 2 })).toThrow("protocol");
});

it("distinguishes denied browser permission from an offline companion without sending another request", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ticket: "t".repeat(43) }))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"));
  vi.stubGlobal("navigator", {
    permissions: { query: async () => ({ state: "denied" }) },
  });
  vi.stubGlobal("fetch", fetchMock);
  try {
    await expect(pcClient(() => {})({ action: "status" })).rejects.toThrow(
      "permission",
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  } finally {
    vi.unstubAllGlobals();
  }
});

import { weekChoices, weeklySelection } from "../src/modules/Journal";
it("builds an explicit Monday to Sunday selection once, retaining edited linked text", () => {
  const make = (kind: Row["kind"], date: string, title: string): Row => ({
    id: crypto.randomUUID(),
    kind,
    updated: new Date().toISOString(),
    v: { title, date },
  });
  const task = make("agenda", "2026-10-11", "Original wording");
  Object.assign(task.v, { completedOn: "2026-12-28", status: "Done" });
  const journal = make("journal", "2026-12-28", "Edited snapshot");
  journal.v.sourceIds = task.id;
  const learn = make("learning", "2027-01-03", "Lesson");
  learn.v.minutes = "20";
  const copy = make("journal", "2027-01-01", "Saved text");
  copy.v.type = "Saved report";
  const all = [
    task,
    journal,
    learn,
    copy,
    make("note", "2027-01-02", "Private"),
    make("learning", "2027-01-04", "Later"),
    make("agenda", "2027-01-01", "Open"),
  ];
  expect(weekChoices(all, "2027-01-01")).toHaveLength(3);
  const output = weeklySelection(all, "2027-01-01", true);
  expect(output).toContain("周报");
  expect(output).toContain("Lesson · 20 min");
  expect(output).toContain("Edited snapshot");
  expect(output).not.toMatch(/Original|Saved text|Private|Later|Open/);
});

it("keeps Calendar scoped to owned events, strips extras and deduplicates instances", async () => {
  const event = {
    id: "one",
    summary: "First",
    description: "excluded",
    start: { date: "2026-12-15" },
  };
  let n = 0;
  const client = googleClient(
    {
      authorize: async (requested) => {
        expect(requested).toBe(
          "https://www.googleapis.com/auth/calendar.events.owned.readonly",
        );
        return "fixture";
      },
      revoke: async () => {},
    },
    async (input, options) => {
      const url = new URL(String(input));
      expect(url.pathname).toBe("/calendar/v3/calendars/primary/events");
      expect(url.searchParams.get("singleEvents")).toBe("true");
      expect(options?.cache).toBe("no-store");
      if (!n++)
        return Response.json({ items: [event], nextPageToken: "page2" });
      expect(url.searchParams.get("pageToken")).toBe("page2");
      return Response.json({
        items: [
          event,
          { id: "two", start: { dateTime: "2026-12-15T23:30:00-05:00" } },
        ],
      });
    },
  );
  const events = await client.list();
  expect(events).toHaveLength(2);
  expect(events[0].start.date).toBe("2026-12-15");
  expect(JSON.stringify(events)).not.toContain("excluded");
});
it("fails closed on broader grants, malformed events, expired grants and late responses", async () => {
  const broader = googleConsent("synthetic", {
    initTokenClient: (options) => ({
      requestAccessToken: () =>
        options.callback({ scope: scope + " extra", access_token: "mock" }),
    }),
    revoke: () => {},
  });
  await expect(broader.authorize(scope)).rejects.toThrow();
  const consent = { authorize: async () => "mock", revoke: async () => {} };
  for (const response of [
    Response.json({ items: [{ id: "bad", start: { date: "invalid" } }] }),
    new Response(null, { status: 401 }),
    new Response(null, { status: 429 }),
  ]) {
    await expect(
      googleClient(consent, async () => response).list(),
    ).rejects.toThrow();
  }
  const client = googleClient(consent, async () => {
    await client.revoke();
    return Response.json({ items: [] });
  });
  await expect(client.list()).rejects.toThrow("Cancelled");
});

import { backupState, compareCoverage } from "../src/modules/backupStatus";
import { coverageMessage } from "../src/modules/coverageMessage";

it("separates absent, extra and changed records even with identical timestamps", () => {
  const fixture = (title: string): Row => ({
    id: crypto.randomUUID(),
    kind: "note",
    updated: "2026-01-01T00:00:00Z",
    v: { title, date: "2026-01-01" },
  });
  const shared = fixture("unchanged"),
    edited = fixture("private");
  const local = [shared, edited, fixture("private local")];
  const file = [
    { ...edited, v: { ...edited.v, title: "private copy" } },
    shared,
    fixture("private file"),
  ];
  const coverage = compareCoverage(local, file);
  expect(coverage).toEqual({ missing: 1, extra: 1, changed: 1, equal: false });
  expect(compareCoverage(local, [...local].reverse()).equal).toBe(true);
  const check = { scope: "full" as const, coverage, id: "hidden" };
  for (const zh of [true, false]) {
    const text = coverageMessage(check, false, true, zh);
    expect(text).not.toMatch(/private|hidden|verified/);
    expect(text).toContain(
      zh ? "1 条记录仅在文件中存在" : "1 record is only in the file",
    );
    expect(coverageMessage(check, true, true, zh)).not.toContain("1");
  }
});
it("keeps historical, partial and unmatched backup evidence separate", () => {
  const id = "1".repeat(64),
    now = Date.now(),
    at = new Date(now).toISOString();
  const proof = JSON.stringify({ id, at });
  expect(backupState("", proof, at, "7", now).state).toBe("pending");
  expect(backupState("bad", "bad", "", "7", now).state).toBe("empty");
  for (const days of [7, 14, 30, 60]) {
    const info = JSON.stringify({
      id,
      created: new Date(now - days * 86400000).toISOString(),
      signature: id,
      records: 1,
    });
    expect(backupState(info, proof, "", String(days), now - 1).state).toBe(
      "verified",
    );
    expect(backupState(info, proof, "", String(days), now).state).toBe("due");
    expect(backupState(info, "", "", String(days), now).state).toBe("pending");
  }
});

import { history, appendHistory } from "../src/database/deletion";
it("expires deletion markers at 90 days and only restores selected IDs", () => {
  const id = crypto.randomUUID(),
    created = new Date().toISOString(),
    row: Row = {
      id,
      kind: "note",
      updated: created,
      v: { title: "example", body: "synthetic", date: created.slice(0, 10) },
    };
  const marker = JSON.stringify([{ id, kind: row.kind, at: 0 }]);
  expect(history(marker, 90 * 86400000)).toEqual([]);
  expect(history(marker, 90 * 86400000 - 1)).toHaveLength(1);
  const image = { version: 1 as const, created, rows: [row] };
  expect(planRecovery([], image, ["note"], [], false, [id]).writes).toEqual([]);
  expect(planRecovery([], image, ["note"], [id], false, [id]).writes).toEqual([
    row,
  ]);
  expect(
    planRecovery([row], image, ["note"], [id], false, [id]).writes,
  ).toEqual([]);
});

import { uploadStatus, restoreStatus } from "../src/modules/restoreStatus";
it("recovery resolves old and new gallery receipts and treats revision gaps conservatively", () => {
  const photos = [
    {
      id: "live",
      published: false,
      category: "City",
      title: "example",
      alt: "text",
      caption: "",
    },
  ];
  const state = { photos, revision: 205 };
  for (let i = 0; i < 10; i++) {
    const id = crypto.randomUUID();
    expect(uploadStatus({ ...state, receipts: [[id, "live"]] }, 1, id)).toBe(
      "found",
    );
    expect(uploadStatus({ ...state, receipts: [[id, "missing"]] }, 6, id)).toBe(
      "removed",
    );
    expect(uploadStatus({ ...state, receipts: [] }, 6, id)).toBe("retry");
    expect(uploadStatus({ ...state, receipts: [] }, 5, id)).toBe("unknown");
    expect(uploadStatus({ ...state, receipts: [] }, 206, id)).toBe("unknown");
    expect(uploadStatus(state, 205, id)).toBe("unknown");
  }
  expect(
    restoreStatus({ ...state, receipts: [["old", "live"]] }, 1, "old"),
  ).toBe("Present");
  expect(
    restoreStatus({ ...state, receipts: [["old", "gone"]] }, 1, "old"),
  ).toBe("Previously restored, now missing");
  expect(
    restoreStatus(
      {
        ...state,
        receipts: [
          ["old", "gone"],
          ["new", "live", "old"],
        ],
      },
      1,
      "old",
    ),
  ).toBe("Present");
  for (const revision of [5, 206])
    expect(restoreStatus({ ...state, receipts: [] }, revision, "old")).toBe(
      "Needs a catalogue check",
    );
  expect(restoreStatus({ ...state, receipts: [] }, 6, "old")).toBe(
    "Ready to restore",
  );
});

it("keeps at most 500 recent markers, without inferring an older deletion", () => {
  const rows = Array.from({ length: 501 }, () => ({
    kind: "note" as const,
    id: crypto.randomUUID(),
  }));
  for (const count of [499, 500, 501]) {
    const raw = appendHistory("[]", rows.slice(0, count), 5);
    expect(history(raw, 5).map((r) => r.id)).toEqual(
      rows
        .slice(0, count)
        .slice(-500)
        .map((r) => r.id),
    );
    expect(history(raw, 5 + 90 * 86400000 - 1)).toHaveLength(
      Math.min(500, count),
    );
    expect(history(raw, 5 + 90 * 86400000)).toHaveLength(0);
    expect(history(raw, 5 + 90 * 86400000 + 1)).toHaveLength(0);
  }
});
