import { asOptions, DateField, SelectField } from "./Pickers";
import { useEdits } from "../app/edits";
import { useLayoutEffect, useRef } from "react";
import { Plus, Search, RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  save,
  editRecord,
  remove,
  useRows,
  sheet,
  type Row,
  type Kind,
  type Values,
} from "../database/store";
import { day } from "../app/prefs";
export type Field = [string, string, (string | string[])?, boolean?];
export const title: Field = ["title", "Title", "text", true],
  date: Field = ["date", "Date", "date", true],
  notes: Field = ["notes", "Notes", "area"],
  tags: Field = ["tags", "Tags"];
export function Records({
  kind,
  fields,
  caption,
  children,
  summary,
  preview,
  validate,
  masked = false,
  optionLabel,
  scope,
  initial = {},
}: {
  kind: Kind;
  fields: Field[];
  caption: string;
  children?: (r: Row) => ReactNode;
  summary?: (rows: Row[]) => ReactNode;
  preview?: (v: Values) => ReactNode;
  validate?: (v: Values) => string;
  masked?: boolean;
  optionLabel?: (key: string, id: string) => string;
  scope?: string;
  initial?: Values;
}) {
  const rows = useRows(kind).filter((r) => !scope || r.v.project === scope);
  const [edit, select] = useState<Row>(),
    [draft, update] = useState<Values>(),
    [q, query] = useState(""),
    [start, from] = useState(""),
    [end, to] = useState(""),
    [err, error] = useState(""),
    [category, filter] = useState("");
  const [dirty, mark] = useState(false),
    [busy, wait] = useState(false);
  useEdits(dirty, busy);
  function mayReplace() {
    return !busy && (!dirty || confirm("Discard the unsaved record?"));
  }
  useLayoutEffect(() => {
    if (!edit) return;
    const input = document.querySelector<HTMLInputElement>(
      `form[data-kind="${kind}"] input`,
    );
    input?.scrollIntoView({ block: "center" });
    input?.focus();
  }, [edit, kind]);
  const searchField = useRef<HTMLInputElement>(null);
  const filtering = Boolean(q || category || start || end);
  const choices = fields.find((f) => Array.isArray(f[2]));
  const list = rows.filter(
    ({ v }) =>
      (!start || v.date >= start) &&
      (!end || v.date <= end) &&
      (!category || !choices || v[choices[0]] === category) &&
      Object.entries(v)
        .filter(([k]) => k !== "file")
        .map(([, value]) => value)
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  function open(r?: Row) {
    if (!mayReplace()) return;
    mark(false);
    error("");
    select(r);
    update(
      r?.v ?? {
        ...Object.fromEntries(
          fields.map(([key, , type]) => [
            key,
            key === "date" ? day() : Array.isArray(type) ? type[0] : "",
          ]),
        ),
        ...initial,
      },
    );
  }
  return (
    <>
      <div className="between record-title">
        <h2>{caption}</h2>
        {!masked && (
          <button className="primary" onClick={() => open()}>
            <Plus aria-hidden="true" />
            Add {caption.toLowerCase()}
          </button>
        )}
      </div>
      {draft && !masked && (
        <section className="record-editor">
          <form
            data-kind={kind}
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              const msg = validate?.(draft);
              if (msg) {
                error(msg);
                return;
              }
              try {
                wait(true);
                if (edit) await editRecord(edit, draft);
                else await save(kind, draft);
                mark(false);
                update(undefined);
                error("");
              } catch {
                error(
                  "Check the title, date, length and storage space. If another tab changed this record, reopen it. Linked journal dates are fixed.",
                );
              } finally {
                wait(false);
              }
            }}
          >
            <fieldset className="edit-fields" disabled={busy}>
              {dirty && <small>Unsaved</small>}
              <div className="grid">
                {fields.map(([k, label, type = "text", required]) => {
                  const value = draft[k] ?? "";
                  const change = (next: string) => {
                    mark(true);
                    update({ ...draft, [k]: next });
                  };
                  if (Array.isArray(type)) {
                    const options = type.map((value) => ({
                      value,
                      label:
                        optionLabel && ["receipt", "photo"].includes(k)
                          ? optionLabel(k, value)
                          : value,
                    }));
                    return (
                      <SelectField
                        key={k}
                        label={label}
                        options={options}
                        value={value}
                        required={required}
                        change={change}
                      />
                    );
                  }
                  if (type === "date")
                    return (
                      <DateField
                        key={k}
                        label={label}
                        value={value}
                        required={required}
                        change={change}
                      />
                    );
                  const props = {
                    value,
                    required,
                    onChange: (e: { target: { value: string } }) =>
                      change(e.target.value),
                  };
                  return (
                    <label key={k}>
                      {label}
                      {type === "area" ? (
                        <textarea {...props} />
                      ) : (
                        <input
                          {...props}
                          type={type}
                          min={type === "number" ? 0 : undefined}
                          step={type === "number" ? "0.01" : undefined}
                        />
                      )}
                    </label>
                  );
                })}
              </div>
              {preview?.(draft)}
              {err && <p role="alert">{err}</p>}
              <div className="row">
                <button className="primary">Save record</button>
                <button
                  type="button"
                  onClick={() => {
                    if (mayReplace()) {
                      mark(false);
                      update(undefined);
                    }
                  }}
                >
                  Cancel
                </button>
              </div>
            </fieldset>
          </form>
        </section>
      )}
      {!masked && (
        <div
          className="record-filters"
          role="group"
          aria-label={caption + " filters"}
        >
          <div className="record-search">
            <label>
              Search records
              <span>
                <Search aria-hidden="true" />
                <input
                  ref={searchField}
                  value={q}
                  onChange={(e) => query(e.target.value)}
                />
              </span>
            </label>
            {choices && (
              <SelectField
                label={"Filter by " + choices[1]}
                value={category}
                change={filter}
                options={[
                  { value: "", label: "All" },
                  ...asOptions(choices[2] as string[]),
                ]}
              />
            )}
          </div>
          <div className="record-dates">
            <DateField label="From" value={start} change={from} />
            <DateField label="Through" value={end} change={to} />
          </div>
          {filtering && (
            <div className="filter-result">
              <span role="status">
                {start && end && start > end
                  ? "Choose an end date on or after the start date."
                  : list.length + " of " + rows.length + " shown"}
              </span>
              <button
                type="button"
                onClick={() => {
                  query("");
                  filter("");
                  from("");
                  to("");
                  searchField.current?.focus();
                }}
              >
                <RotateCcw aria-hidden="true" />
                Clear filters
              </button>
            </div>
          )}
        </div>
      )}
      {masked ? (
        <section>Privacy mode · Records hidden</section>
      ) : (
        <>
          {summary?.(list)}
          {kind !== "finance" && list.length > 0 && (
            <details>
              <summary>Export filtered {caption.toLowerCase()} records</summary>
              <p>
                Plaintext files may contain private data. Only the displayed
                form columns are included.
              </p>
              <div className="row">
                {["CSV", "XLSX"].map((format) => (
                  <button
                    key={format}
                    onClick={() => {
                      if (
                        confirm(
                          "Download the visible columns without encryption?",
                        )
                      )
                        void sheet(
                          [
                            fields.map((f) => f[1]),
                            ...list.map((r) =>
                              fields.map((f) => r.v[f[0]] || ""),
                            ),
                          ],
                          format,
                          kind,
                        ).catch(() => alert("Export failed."));
                    }}
                  >
                    Download {format}
                  </button>
                ))}
              </div>
            </details>
          )}
          <section className="record-list">
            {!list.length && (
              <p>No matching records. Add an entry or adjust the filters.</p>
            )}
            {list.map((r) => (
              <article key={r.id} id={r.id}>
                <small>
                  {r.v.date} · {r.v.type}
                </small>
                <h3>{r.v.title}</h3>
                {children
                  ? children(r)
                  : fields.slice(2).map(([key, label]) =>
                      r.v[key] ? (
                        <p key={key}>
                          {label} · {r.v[key]}
                        </p>
                      ) : null,
                    )}
                <div className="row">
                  <button
                    onClick={() => {
                      open(r);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() =>
                      void remove(r).catch(() => alert("Delete failed"))
                    }
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </>
  );
}
