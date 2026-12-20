import { test, expect, type Page } from "@playwright/test";

async function inventory(p: Page) {
  return p.evaluate(
    () =>
      new Promise<{ title: string; kind: string }[]>((resolve, reject) => {
        const open = indexedDB.open("will-local-demo");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const rows = db.transaction("rows").objectStore("rows").getAll();
          rows.onsuccess = () =>
            resolve(
              rows.result.map((r) => ({ title: r.v.title, kind: r.kind })),
            );
          rows.onerror = () => reject(rows.error);
          db.close();
        };
      }),
  );
}
for (const mode of [
  "peer edit",
  "same timestamp",
  "already gone",
  "cancel",
  "current",
])
  test("delete confirmation · " + mode, async ({ page, context }) => {
    await page.goto("/app/vault");
    await page.evaluate(() =>
      localStorage.setItem("will.deletionHistory", "[]"),
    );
    await page.getByText("Add note", { exact: true }).click();
    const form = page.locator("form[data-kind=note]");
    await form.getByLabel("Title").fill("First");
    await form.getByLabel("Markdown").fill("Original text");
    await form.getByText("Save record").click();
    await page.getByRole("heading", { name: "First", exact: true }).waitFor();
    const peer = await context.newPage();
    await peer.goto("/app/vault");
    await peer.getByText("Edit", { exact: true }).click();
    const edit = peer.locator("form[data-kind=note]");
    await edit.getByLabel("Title").fill("Latest");
    await edit.getByLabel("Markdown").fill("Changed body");
    const next = page.waitForEvent("dialog");
    const clicked = page.getByText("Delete", { exact: true }).click();
    const confirm = await next;
    const warnings: string[] = [];
    page.on("dialog", async (d) => {
      warnings.push(d.message());
      await d.dismiss();
    });
    try {
      if (mode === "peer edit") {
        await edit.getByText("Save record").click();
        await peer
          .getByRole("heading", { name: "Latest", exact: true })
          .waitFor();
      }
      if (mode === "same timestamp" || mode === "already gone")
        await peer.evaluate(
          (gone) =>
            new Promise<void>((resolve, reject) => {
              const open = indexedDB.open("will-local-demo");
              open.onsuccess = () => {
                const db = open.result,
                  tx = db.transaction("rows", "readwrite"),
                  table = tx.objectStore("rows"),
                  read = table.getAll();
                read.onsuccess = () => {
                  const r = read.result[0];
                  r.v.title = "Latest";
                  if (gone) table.delete(r.id);
                  else table.put(r);
                };
                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(tx.error);
                db.close();
              };
            }),
          mode === "already gone",
        );
    } finally {
      if (mode === "cancel") await confirm.dismiss();
      else await confirm.accept();
    }
    await clicked;
    if (mode === "current") {
      await expect.poll(() => inventory(peer)).toEqual([]);
      await expect
        .poll(() =>
          peer.evaluate(
            () =>
              JSON.parse(localStorage.getItem("will.deletionHistory")!).length,
          ),
        )
        .toBe(1);
    } else {
      if (mode !== "cancel")
        await expect
          .poll(() => warnings.join(" "), { timeout: 2500 })
          .toMatch(mode === "already gone" ? /already removed/ : /changed/);
      const rows = await inventory(peer);
      expect(rows.map((r) => r.kind).sort()).toEqual(
        mode === "peer edit"
          ? ["note", "revision"]
          : mode === "already gone"
            ? []
            : ["note"],
      );
      if (rows.length)
        expect(rows.find((r) => r.kind === "note")?.title).toBe(
          mode === "cancel" ? "First" : "Latest",
        );
      expect(
        await peer.evaluate(() => localStorage.getItem("will.deletionHistory")),
      ).toBe("[]");
    }
  });
