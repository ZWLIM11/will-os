import { useState } from "react";
import { Records, date, tags, type Field } from "../components/Records";
import { download, type Row } from "../database/store";
import { day, usePref } from "../app/prefs";
const parts = [
  ["title", "Completed work", "完成工作"],
  ["learning", "Learning", "新知识"],
  ["insight", "Insights", "心得"],
  ["block", "Blockers", "难点"],
  ["next", "Next steps", "下一步"],
  ["plan", "Plans", "计划"],
];
export function report(rows: Row[], anchor: string, mode: number, cn: boolean) {
  const start = new Date(anchor + "T00:00:00Z");
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  const filtered = rows
    .filter(({ v }) =>
      mode === 0
        ? v.date === anchor
        : mode === 1
          ? Date.parse(v.date) >= +start &&
            Date.parse(v.date) < +start + 7 * 86400000
          : v.date.startsWith(anchor.slice(0, 7)),
    )
    .reverse();
  return (
    "# " +
    (cn ? ["日结", "周报", "月报"] : ["Daily", "Weekly", "Monthly"])[mode] +
    " · " +
    anchor +
    "\n\n" +
    (filtered
      .map(
        ({ v }) =>
          "## " +
          v.date +
          "\n" +
          parts
            .filter(([k]) => v[k])
            .map(([k, en, zh]) => "- " + (cn ? zh : en) + " · " + v[k])
            .join("\n"),
      )
      .join("\n\n") || (cn ? "暂无记录" : "No entries in period"))
  );
}
export default function Journal() {
  const cn = usePref("language", "English") === "中文",
    [anchor, pick] = useState(day()),
    [draft, edit] = useState("");
  const fields: Field[] = [
    date,
    ...parts.map(([k, en, zh]): Field => [
      k,
      cn ? zh : en,
      "area",
      k === "title",
    ]),
    tags,
  ];
  return (
    <Records
      kind="journal"
      caption="Journal entry"
      fields={fields}
      summary={(rows) => (
        <section>
          <h2>Compile from filtered entries</h2>
          <label>
            Period containing
            <input
              type="date"
              value={anchor}
              onChange={(e) => pick(e.target.value)}
            />
          </label>
          <div className="row">
            {["Daily 日结", "Weekly 周报", "Monthly 月报"].map((t, i) => (
              <button
                key={t}
                disabled={!anchor}
                onClick={() => edit(report(rows, anchor, i, cn))}
              >
                {t}
              </button>
            ))}
          </div>
          <label>
            Editable report
            <textarea value={draft} onChange={(e) => edit(e.target.value)} />
          </label>
          <div className="row">
            <button
              onClick={() =>
                navigator.clipboard
                  .writeText(draft)
                  .catch(() => alert("Clipboard denied"))
              }
            >
              Copy
            </button>
            {["md", "txt"].map((ext) => (
              <button
                key={ext}
                onClick={() => download("report." + ext, draft)}
              >
                Save .{ext}
              </button>
            ))}
          </div>
        </section>
      )}
    />
  );
}
