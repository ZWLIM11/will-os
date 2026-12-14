import { useState } from "react";
import { useRows, saveReview, type Row } from "../database/store";
import { sourcesFor, sourceText, linkedIds } from "./activity";
import { usePref } from "../app/prefs";

export default function DayReview({ date }: { date: string }) {
  const rows = useRows(["agenda", "note", "learning", "journal"]);
  const already = new Set(
    rows
      .filter((r) => r.kind === "journal" && r.v.date === date)
      .flatMap(linkedIds),
  );
  const options = sourcesFor(rows, date).filter((r) => !already.has(r.id));
  const [selected, pick] = useState<Row[]>([]),
    [text, edit] = useState<string>(),
    [msg, report] = useState(""),
    [busy, wait] = useState(false);
  const masked = usePref("privacy", "true") === "true";
  const [reveal, show] = useState(false);
  const visible = !masked || reveal;
  function reset() {
    pick([]);
    edit(undefined);
    report("");
    show(false);
  }
  return (
    <section>
      <h2>Review your day</h2>
      <p>
        {date} · Choose work you want in your journal. Only selected titles and
        learning minutes go into the draft. Your edits stay independent of the
        originals.
      </p>
      {!visible ? (
        <button onClick={() => show(true)}>Review private sources</button>
      ) : text === undefined ? (
        <>
          {!options.length && (
            <p>
              No more completed tasks, learning sessions or notes for this day.
            </p>
          )}
          {options.map((r) => (
            <label key={r.id} className="row">
              <input
                type="checkbox"
                checked={selected.some((s) => s.id === r.id)}
                onChange={(e) =>
                  pick(
                    e.target.checked
                      ? [...selected, r]
                      : selected.filter((s) => s.id !== r.id),
                  )
                }
              />
              {r.kind === "agenda"
                ? "Completed"
                : r.kind === "note"
                  ? "Note"
                  : "Learning"}{" "}
              · {sourceText(r)}
            </label>
          ))}
          {options.length > 0 && (
            <button
              disabled={!selected.length}
              onClick={() => edit(selected.map(sourceText).join("\n"))}
            >
              Preview journal entry
            </button>
          )}
        </>
      ) : (
        <>
          <label>
            Journal snapshot
            <textarea
              rows={5}
              value={text}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <button
            disabled={busy || !text.trim()}
            onClick={async () => {
              wait(true);
              try {
                await saveReview(selected, date, text);
                reset();
                report("Journal entry saved.");
              } catch {
                report(
                  "Could not save. Check space, length and whether a selected record changed or was already included. Copy your draft before starting over.",
                );
              } finally {
                wait(false);
              }
            }}
          >
            Save journal snapshot
          </button>
        </>
      )}
      {(selected.length > 0 || reveal) && (
        <button onClick={reset} disabled={busy}>
          Cancel review
        </button>
      )}
      <p role="status">{msg}</p>
    </section>
  );
}
