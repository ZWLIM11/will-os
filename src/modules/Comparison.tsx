import { useState, useRef } from "react";
import { combineNote, type NoteChoice } from "../database/recovery";
import type { Row } from "../database/store";
function display(value?: string) {
  if (value === undefined) return "Field absent";
  if (value === "") return "Empty";
  if (!/^data:/i.test(value)) return value;
  const header =
    /^data:(image\/(?:png|jpeg|webp)|application\/pdf);base64,/.exec(value);
  if (!header) return "Embedded data";
  return (
    header[1] +
    " · " +
    Math.floor(
      ((value.length -
        header[0].length -
        (value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0)) *
        3) /
        4,
    ) +
    " bytes"
  );
}
export function Comparison({
  local,
  incoming,
  choice,
  choose,
  whole,
}: {
  local: Row;
  incoming: Row;
  choice?: NoteChoice;
  choose?: (choice: NoteChoice) => void;
  whole: boolean;
}) {
  const selected = choice?.fields ?? [];
  const result = whole
    ? incoming
    : choice
      ? combineNote(local, incoming, choice)
      : local;
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const note = local.kind === "note";
  const [shown, reveal] = useState(false);
  const fields = Array.from(
    new Set([...Object.keys(local.v), ...Object.keys(incoming.v)]),
  ).filter((k) => local.v[k] !== incoming.v[k]);
  return (
    <div style={{ overflowWrap: "anywhere" }}>
      <p>Changed fields · {fields.join(", ")}</p>
      <button
        type="button"
        aria-expanded={shown}
        onClick={() => reveal(!shown)}
      >
        {shown ? "Hide values" : "Reveal changed values"}
      </button>
      {note && choose && (
        <p>
          No shared edit history. Keep this browser’s text unless you choose a
          field from the file. Other fields stay local.
        </p>
      )}
      {selected.length > 0 && !whole && (
        <strong>Combining note · {selected.join(", ")} from backup</strong>
      )}
      {shown && note && choose && (
        <button
          className="review-result"
          onClick={() => {
            resultTitle.current?.focus();
            resultTitle.current?.scrollIntoView({ block: "center" });
          }}
        >
          Review result
        </button>
      )}
      {shown &&
        fields.map((field) => (
          <div key={field}>
            <h4>{field}</h4>
            <dl className="field-review">
              <div>
                <dt>This browser</dt>
                <dd>{display(local.v[field])}</dd>
              </div>
              <div>
                <dt>Backup</dt>
                <dd>{display(incoming.v[field])}</dd>
              </div>
              <div>
                <dt>Result</dt>
                <dd>{display(result.v[field])}</dd>
              </div>
            </dl>
            {note && choose && (field === "title" || field === "body") && (
              <label className="row">
                <input
                  type="checkbox"
                  checked={selected.includes(field)}
                  onChange={(e) =>
                    choose({
                      fields: e.target.checked
                        ? [...selected, field]
                        : selected.filter((k) => k !== field),
                      at: new Date().toISOString(),
                    })
                  }
                />
                Use backup {field}
              </label>
            )}
          </div>
        ))}
      {shown && note && (
        <section>
          <h4 tabIndex={-1} ref={resultTitle}>
            Resulting note
          </h4>
          <strong>{display(result.v.title)}</strong>
          <p style={{ whiteSpace: "pre-wrap" }}>{display(result.v.body)}</p>
        </section>
      )}
    </div>
  );
}
