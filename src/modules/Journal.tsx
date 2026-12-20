import { useEdits } from "../app/edits";
import DayReview from "./DayReview";
import { linkedIds, interval, completionDate, sourceText } from "./activity";
import { useState, useRef, useEffect } from "react";
import { Records, date, tags, type Field } from "../components/Records";
import { save, useRows, download, type Row } from "../database/store";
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
  const [start, end] = interval(anchor, "Week");
  const filtered = rows
    .filter((r) => r.kind === "journal" && r.v.type !== "Saved report")
    .filter(({ v }) =>
      mode === 0
        ? v.date === anchor
        : mode === 1
          ? v.date >= start && v.date <= end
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
  const sources = useRows(["agenda", "note", "learning"]);
  const [status, say] = useState(""),
    [saving, wait] = useState(false);
  const snapshots = useRows("journal").filter(
    (r) => r.v.type === "Saved report",
  );
  const lookup = new Map(sources.map((r) => [r.id, r]));
  const [excluded, omit] = useState<string[]>([]);
  const cn = usePref("language", "English") === "中文",
    [anchor, pick] = useState(day()),
    [draft, edit] = useState("");

  const [baseline, remember] = useState("");
  const editor = useRef<HTMLTextAreaElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  type Next = { text: string; date: string; message?: string };
  const [pending, request] = useState<Next>();
  const [failure, fail] = useState("");
  const dirty = draft !== baseline;
  const zone = usePref("zone", "Asia/Kuala_Lumpur");
  const saved = snapshots.find(
    (r) => r.v.title === draft && r.v.date === anchor,
  );
  const previous =
    saved ??
    snapshots.find((r) => r.v.title === baseline && r.v.date === anchor);
  const time =
    previous &&
    new Date(previous.updated).toLocaleString(cn ? "zh-CN" : "en-GB", {
      timeZone: zone,
      dateStyle: "medium",
      timeStyle: "medium",
    });
  useEdits(dirty && !saved, saving);
  useEffect(() => {
    if (pending) dialog.current?.showModal();
  }, [pending]);
  function close() {
    dialog.current?.close();
    request(undefined);
    fail("");
    editor.current?.focus();
  }
  function apply(next: Next) {
    pick(next.date);
    edit(next.text);
    remember(next.text);
    say(next.message ?? "");
    if (pending) close();
  }
  function change(text: string, date = anchor, message = "") {
    if (saving) return;
    const next = { text, date, message };
    if (dirty && !saved) request(next);
    else apply(next);
  }
  async function saveCopy() {
    if (saving || !draft.trim()) return;
    const field = editor.current;
    const selection =
      field &&
      ([
        field.selectionStart,
        field.selectionEnd,
        field.selectionDirection,
      ] as const);
    wait(true);
    try {
      if (!saved)
        await save("journal", {
          date: anchor,
          type: "Saved report",
          title: draft,
        });
      remember(draft);
      if (pending)
        apply({ ...pending, message: "Saved a copy for " + anchor + "." });
      else say("Report saved locally.");
    } catch {
      const error =
        "Couldn’t save. Your text is still here. Check length and available space, then try again before leaving.";
      if (pending) fail(error);
      else {
        say(error);
        requestAnimationFrame(() => {
          if (!field?.isConnected || !selection) return;
          field.focus();
          field.setSelectionRange(...selection);
        });
      }
    } finally {
      wait(false);
    }
  }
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
    <>
      <dialog
        ref={dialog}
        aria-labelledby="draft-choice"
        onCancel={(e) => {
          e.preventDefault();
          if (!saving) close();
        }}
      >
        <h2 id="draft-choice">Keep your report edits?</h2>
        <p>
          Save a copy for {anchor} before replacing this draft. It will be
          stored unencrypted in this browser.
        </p>
        {failure && <p role="alert">{failure}</p>}
        <div className="row">
          <button disabled={saving} onClick={close}>
            Keep editing
          </button>
          <button
            disabled={saving || !draft.trim()}
            className="primary"
            onClick={saveCopy}
          >
            Save a copy
          </button>
          <button disabled={saving} onClick={() => pending && apply(pending)}>
            Discard edits
          </button>
        </div>
      </dialog>
      <label>
        Review date
        <input
          type="date"
          value={anchor}
          disabled={saving}
          onChange={(e) => {
            if (e.target.value && e.target.value !== anchor)
              change("", e.target.value);
          }}
        />
      </label>
      <DayReview key={anchor} date={anchor} />
      <Records
        kind="journal"
        caption="Journal entry"
        fields={fields}
        summary={(rows) => (
          <section>
            <h2>Compile from filtered entries</h2>
            <WeeklyReview
              key={anchor}
              rows={[...sources, ...rows]}
              anchor={anchor}
              cn={cn}
              apply={(text) =>
                change(text, anchor, "Weekly review ready in Editable report.")
              }
            />
            <p>
              Use the review date above. Weeks start Monday. Only the checked
              journal entries in the selected period will be included.
            </p>
            <details>
              <summary>Choose report entries</summary>
              {rows
                .filter((r) => r.v.type !== "Saved report")
                .map((r) => (
                  <label className="row" key={r.id}>
                    <input
                      type="checkbox"
                      checked={!excluded.includes(r.id)}
                      onChange={(e) =>
                        omit(
                          e.target.checked
                            ? excluded.filter((id) => id !== r.id)
                            : [...excluded, r.id],
                        )
                      }
                    />
                    {r.v.date} · {r.v.title}
                  </label>
                ))}
            </details>
            <div className="row">
              {["Daily 日结", "Weekly 周报", "Monthly 月报"].map((t, i) => (
                <button
                  key={t}
                  disabled={!anchor}
                  onClick={() => {
                    change(
                      report(
                        rows.filter((r) => !excluded.includes(r.id)),
                        anchor,
                        i,
                        cn,
                      ),
                    );
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <p>
              Saved reports are unencrypted local records. Closing this tab can
              lose any changes since your last save.
            </p>
            <label>
              Editable report
              <textarea
                ref={editor}
                autoComplete="off"
                readOnly={saving}
                value={draft}
                onChange={(e) => {
                  edit(e.target.value);
                  say("");
                }}
              />
            </label>
            <p role="status">{status}</p>
            <div className="report-tools">
              <div aria-live="polite" aria-atomic="true">
                <strong>
                  {dirty && !saved
                    ? "Unsaved"
                    : saved
                      ? "Saved on this browser"
                      : "Report preview"}
                </strong>
                {saved ? (
                  <small>
                    Saved here at {time} · Local copy is unencrypted
                  </small>
                ) : (
                  dirty && (
                    <small>
                      {time
                        ? "Unsaved changes since " + time
                        : "Unsaved changes"}
                    </small>
                  )
                )}
              </div>
              <button
                disabled={!draft.trim() || saving || !!saved}
                onClick={saveCopy}
              >
                Save a copy · {anchor}
              </button>
            </div>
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
              <button disabled={!draft} onClick={() => change("")}>
                Clear preview
              </button>

              {["md", "txt"].map((ext) => (
                <button
                  key={ext}
                  onClick={() =>
                    download(
                      "report." + ext,
                      ext === "md"
                        ? draft
                            .replace(
                              /[&<>]/g,
                              (c) =>
                                ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[
                                  c
                                ] || c,
                            )
                            .replace(/([\\\[\]])/g, "\\$1")
                        : draft,
                    )
                  }
                >
                  Save .{ext}
                </button>
              ))}
            </div>

            {snapshots.length > 0 && (
              <details>
                <summary>Saved reports</summary>
                <p>Saved copies are excluded from future reports.</p>
                {snapshots.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      change(r.v.title, r.v.date);
                    }}
                  >
                    {r.v.date} · {r.v.title.slice(0, 54)}
                  </button>
                ))}
              </details>
            )}
          </section>
        )}
      >
        {(r) => (
          <>
            {fields.slice(2).map(
              ([key, label]) =>
                r.v[key] && (
                  <p key={key}>
                    {label} · {r.v[key]}
                  </p>
                ),
            )}
            {linkedIds(r).map((id, i) => {
              const source = lookup.get(id);
              return (
                <small key={id}>
                  {!source
                    ? "Source unavailable"
                    : source.updated !== r.v.sourceTimes?.split(",")[i]
                      ? "Source changed · saved text retained"
                      : "Linked " + source.kind}{" "}
                </small>
              );
            })}
          </>
        )}
      </Records>
    </>
  );
}

export function weekChoices(rows: Row[], anchor: string) {
  const [start, end] = interval(anchor, "Week");
  return rows
    .filter(
      (r) =>
        (r.kind === "learning" ||
          (r.kind === "agenda" && r.v.status === "Done") ||
          (r.kind === "journal" && r.v.type !== "Saved report")) &&
        completionDate(r) >= start &&
        completionDate(r) <= end,
    )
    .sort(
      (a, b) =>
        completionDate(a).localeCompare(completionDate(b)) ||
        a.id.localeCompare(b.id),
    );
}
export function weeklySelection(rows: Row[], anchor: string, cn: boolean) {
  const chosen = weekChoices(rows, anchor);
  const journals = chosen.filter((r) => r.kind === "journal");
  const linked = new Set(journals.flatMap(linkedIds));
  const lines = chosen
    .filter((r) => r.kind !== "journal" && !linked.has(r.id))
    .map(
      (r) =>
        "- " +
        completionDate(r) +
        " · " +
        (r.kind === "agenda"
          ? cn
            ? "已完成"
            : "Completed"
          : cn
            ? "学习"
            : "Learning") +
        " · " +
        sourceText(r),
    );
  const [start, end] = interval(anchor, "Week");
  const heading =
    "# " + (cn ? "周报" : "Weekly review") + " · " + start + " – " + end;
  return [
    heading,
    ...lines,
    journals.length
      ? report([...journals].reverse(), anchor, 1, cn)
          .split("\n\n")
          .slice(1)
          .join("\n\n")
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}
function WeeklyReview({
  anchor,
  rows,
  cn,
  apply,
}: {
  anchor: string;
  rows: Row[];
  cn: boolean;
  apply: (text: string) => void;
}) {
  const [keys, setKeys] = useState<string[]>([]);
  const masked = usePref("privacy", "true") === "true";
  const [shown, reveal] = useState(false);
  const [expanded, expand] = useState(false);
  const options = expanded ? weekChoices(rows, anchor) : [];
  const key = (r: Row) => r.id + "/" + r.updated;
  const picked = options.filter((r) => keys.includes(key(r)));
  const [start, end] = interval(anchor, "Week");
  return (
    <details
      onToggle={(e) => {
        expand(e.currentTarget.open);
        if (!e.currentTarget.open) {
          reveal(false);
          setKeys([]);
        }
      }}
    >
      <summary>
        Weekly review · {start} – {end}
      </summary>
      <p>
        Choose completed tasks, learning sessions and filtered journal entries.
        Journal entries include all their report fields. Selecting a linked
        entry keeps its saved wording and skips the matching source.
      </p>
      {masked && !shown ? (
        <button onClick={() => reveal(true)}>Show weekly sources</button>
      ) : (
        <>
          {!options.length && <p>No activity recorded for this week.</p>}
          {options.map((r) => (
            <label key={key(r)} className="row">
              <input
                type="checkbox"
                checked={keys.includes(key(r))}
                onChange={(e) =>
                  setKeys(
                    e.target.checked
                      ? [...keys, key(r)]
                      : keys.filter((k) => k !== key(r)),
                  )
                }
              />
              {completionDate(r)} ·{" "}
              {r.kind === "agenda"
                ? "Task"
                : r.kind === "journal"
                  ? "Journal"
                  : "Learning"}{" "}
              · {sourceText(r)}
            </label>
          ))}
          {picked.length !== keys.length && (
            <p role="status">
              Changed or removed entries were excluded. Check the remaining
              selection.
            </p>
          )}
          <button
            disabled={!picked.length}
            onClick={() => apply(weeklySelection(picked, anchor, cn))}
          >
            Preview weekly review ({picked.length})
          </button>
        </>
      )}
    </details>
  );
}
