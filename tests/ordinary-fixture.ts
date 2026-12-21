import { expect, type Page } from "@playwright/test";
import {
  kinds,
  row,
  type Row,
  type Kind,
  type Values,
} from "../src/database/store";

// Generate all binary fixtures locally. Never load files from the owner's workspace.
async function attachments(page: Page) {
  const sheet = await page.context().newPage();
  try {
    await sheet.setContent(
      "<h1>Synthetic archive</h1><p>Recovery exercise · 2026</p>",
    );
    const pdf =
      "data:application/pdf;base64," +
      (await sheet.pdf({ format: "A4" })).toString("base64");
    const png = await sheet.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 768;
      const ctx = canvas.getContext("2d")!;
      const pixels = ctx.createImageData(canvas.width, canvas.height);
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const i = 4 * (y * canvas.width + x);
          pixels.data[i] = (x * y) % 256;
          pixels.data[i + 1] = (x ^ y) % 256;
          pixels.data[i + 2] = (x * x + y * y) % 256;
          pixels.data[i + 3] = 255;
        }
      }
      ctx.putImageData(pixels, 0, 0);
      return canvas.toDataURL("image/png");
    });
    expect(Buffer.byteLength(png.split(",")[1], "base64")).toBeGreaterThan(
      200000,
    );
    return { pdf, png };
  } finally {
    await sheet.close();
  }
}

export async function ordinaryFixture(page: Page) {
  const { pdf, png } = await attachments(page);
  const date = "2026-12-14",
    updated = date + "T02:00:00.000Z";
  const make = (kind: Kind, title: string, fields: Values = {}): Row =>
    row.parse({
      id: crypto.randomUUID(),
      kind,
      updated,
      v: { title, date, ...fields },
    });
  const next = make("agenda", "Weekly review", {
    status: "Open",
    repeat: "Weekly",
    date: "2026-12-21",
    priority: "High",
    type: "Task",
  });
  const done = make("agenda", "Weekly review", {
    status: "Done",
    repeat: "Weekly",
    successor: next.id,
    completedOn: date,
    type: "Task",
  });
  const subscription = make("finance", "Synthetic plan", {
    type: "Subscription",
    cycle: "Monthly",
    amount: "12.50",
    date: "2027-01-14",
  });
  const expense = make("finance", "Synthetic payment", {
    type: "Expense",
    subscription: subscription.id,
    category: "Subscriptions",
    amount: "12.50",
  });
  const photo = make("photo", "Test image", { file: png });
  const receipt = make("receipt", "Purchase record", { file: pdf });
  const note = make("note", "行程 Trip", {
    body: "路线 Route\n第二天 Day two",
  });
  const project = make("codexProject", "Offline planning", {
    state: "Active",
    branch: "fixture",
  });
  const rows = [
    next,
    done,
    subscription,
    expense,
    receipt,
    photo,
    note,
    project,
    make("inventory", "Synthetic camera", {
      photo: photo.id,
      receipt: receipt.id,
      amount: "55.00",
    }),
    make("revision", "Route revision", {
      source: note.id,
      body: "旧路线 Earlier route",
      asof: updated,
    }),
    make("journal", "Weekly snapshot", {
      sourceIds: [note.id, done.id].join(","),
      sourceTimes: [updated, updated].join(","),
    }),
    make("journal", "Weekly totals", {
      type: "Saved report",
      date: "2026-12-12",
    }),
    make("paper", "Synthetic study", { file: pdf }),
    make("document", "Synthetic document", { file: pdf }),
    make("codexAudit", "Saved codexTask"),
    make("codexTask", "Review", {
      project: project.id,
      status: "Draft",
      request: "Review synthetic record",
    }),
    make("codexDoc", "AGENTS.md", {
      project: project.id,
      body: "Local exercise",
    }),
    make("codexPrompt", "Checklist", {
      project: project.id,
      body: "Review the test fixture",
    }),
    make("codexRelease", "Test checkpoint", {
      project: project.id,
      notes: "Offline only",
    }),
    make("place", "Example park", { rating: "4" }),
    make("media", "Example book", {
      type: "Book",
      status: "In progress",
      progress: "30",
      total: "90",
    }),
    make("workflow", "Clean names", {
      steps: JSON.stringify([{ index: 0, op: "trim" }]),
    }),
    make("bookmark", "Reference", { link: "https://example.org/" }),
    make("learning", "Practice", { minutes: "25" }),
    make("market", "Watchlist", { notes: "Sample local entry" }),
    make("conversation", "Discussion", { answer: "Sample reply", cost: "0" }),
    make("agent", "Reading exercise", { type: "Study questions" }),
    make("memory", "Example memory", { body: "Synthetic entry" }),
    make("trip", "Example city", { cost: "31.00" }),
    make("wardrobe", "Blue shirt", { notes: "Synthetic item" }),
    make("decision", "Choose route", { notes: "Shorter walk" }),
    make("snippet", "Greeting", { body: "Hello" }),
    make("project", "Recovery trial", { notes: "Local" }),
    make("skill", "Writing", { evidence: "https://example.org/" }),
    make("prompt", "Practice", { body: "Summarize test data" }),
    make("quick", "Shopping list", { notes: "Tea" }),
    make("fitness", "Exercise", { sets: "2", reps: "12" }),
    make("template", "Expenses", {
      schema: JSON.stringify([
        { name: "Label", type: "Text", fallback: "", required: true },
      ]),
    }),
    make("card", "Capital of Malaysia", { answer: "Kuala Lumpur" }),
  ];
  expect(new Set(rows.map((r) => r.kind))).toEqual(new Set(kinds));
  return rows;
}
