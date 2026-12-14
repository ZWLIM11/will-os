import { useEffect, useRef, useState } from "react";
import { column, clean, valid, compare, type Column } from "./transform";
import { sheet, useRows, save, remove } from "../database/store";
import { Pipeline } from "./Pipeline";
import { day } from "../app/prefs";
type Matrix = string[][];
type Book = { sheet: string; data: Matrix }[];
export default function Studio() {
  const [cols, columns] = useState([column("Name"), column("Category")]),
    [rows, update] = useState<Matrix>([]),
    [old, undo] = useState<Matrix>(),
    [next, show] = useState<Matrix>(),
    [book, load] = useState<Book>([]),
    [index, pick] = useState(0),
    [map, assign] = useState<number[]>([]),
    [key, match] = useState(0),
    [busy, status] = useState(false),
    [paste, text] = useState(""),
    [find, search] = useState(""),
    [sort, order] = useState(-1),
    [offset, page] = useState(0),
    [target, change] = useState(1),
    [pattern, rule] = useState(""),
    [value, replace] = useState(""),
    [name, rename] = useState("Records"),
    [tab, sheetName] = useState("Data"),
    [omit, skip] = useState<number[]>([]);
  const worker = useRef<Worker | null>(null),
    templates = useRows("template");
  useEffect(() => () => worker.current?.terminate(), []);
  function commit(data: Matrix) {
    if (data.length > 5000) return alert("Limit of 5000 rows");
    undo(rows);
    update(data);
    show(undefined);
    page(0);
  }
  function reset(c: Column[]) {
    undo(undefined);
    columns(c);
    assign([]);
    match(0);
    change(c.length - 1);
    skip([]);
    order(-1);
    show(undefined);
  }
  function cancel() {
    worker.current?.terminate();
    status(false);
  }
  function parse(file: File) {
    show(undefined);
    load([]);
    cancel();
    status(true);
    const w = new Worker(new URL("./import.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.current = w;
    const fail = () => {
      cancel();
      alert("Check CSV or XLSX and session limits.");
    };
    w.onerror = fail;
    w.onmessage = (e) => {
      if (!e.data?.[0]?.data?.length) return fail();
      cancel();
      load(e.data);
      pick(0);
      assign([]);
    };
    w.postMessage(file);
  }
  const data = book[index]?.data || [],
    headers = data[0] || [];
  const mapped = data
    .slice(1)
    .map((row) => cols.map((c, i) => row[map[i] ?? i] ?? c.fallback));
  const diff = compare(rows, mapped, key);
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(row[key], (counts.get(row[key]) || 0) + 1);
  const errors = rows.filter((r) =>
    cols.some((c, j) => !valid(r[j], c)),
  ).length;
  const filtered = rows
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => r.join(" ").toLowerCase().includes(find.toLowerCase()));
  if (sort >= 0)
    filtered.sort((a, b) =>
      a.r[sort].localeCompare(b.r[sort], undefined, { numeric: true }),
    );
  const options = cols.map((c, i) => (
    <option key={i} value={i}>
      {c.name}
    </option>
  ));
  const active = cols.map((_, i) => i).filter((i) => !omit.includes(i));
  const download = (f: string) =>
    sheet(
      [
        active.map((i) => cols[i].name),
        ...filtered.map(({ r }) =>
          active.map((i) =>
            cols[i].type === "Number" && r[i] ? Number(r[i]) : r[i],
          ),
        ),
      ],
      f,
      name,
      tab,
    ).catch(() => alert("Check file and sheet name."));
  return (
    <>
      <section>
        <h2>Session workspace</h2>
        <p>
          Only saved templates carry over to your next session. Use sample data
          only. CSV / XLSX · 3 MB, 12 sheets, 5,000 rows, 40 columns. Values
          only. Formatting, formulas, links and macros are not preserved.
        </p>
        <details>
          <summary>Columns & reusable templates</summary>
          {cols.map((c, i) => {
            const patch = (v: Partial<Column>) =>
              columns(cols.map((o, j) => (i === j ? { ...o, ...v } : o)));
            return (
              <div className="grid" key={i}>
                <label>
                  Column {i + 1}
                  <input
                    value={c.name}
                    onChange={(e) => patch({ name: e.target.value })}
                  />
                </label>
                <label>
                  Format
                  <select
                    value={c.type}
                    onChange={(e) => patch({ type: e.target.value })}
                  >
                    {["Text", "Date", "Number"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Default
                  <input
                    value={c.fallback}
                    onChange={(e) => patch({ fallback: e.target.value })}
                  />
                </label>
                <label className="row">
                  <input
                    type="checkbox"
                    checked={c.required}
                    onChange={() => patch({ required: !c.required })}
                  />
                  Required
                </label>
              </div>
            );
          })}
          <div className="row">
            <button
              disabled={!!rows.length || cols.length >= 40}
              onClick={() =>
                reset([...cols, column("Field " + (cols.length + 1))])
              }
            >
              Add column
            </button>
            <button
              disabled={!!rows.length || cols.length === 1}
              onClick={() => reset(cols.slice(0, -1))}
            >
              Remove last column
            </button>
            <label>
              Template name
              <input value={name} onChange={(e) => rename(e.target.value)} />
            </label>
            <button
              disabled={
                !name.trim() ||
                cols.some(
                  (c) =>
                    !c.name.trim() ||
                    c.name.length > 120 ||
                    c.fallback.length > 1000,
                )
              }
              onClick={() =>
                save("template", {
                  title: name,
                  date: day(),
                  schema: JSON.stringify(cols),
                })
              }
            >
              Save template
            </button>
          </div>
          {templates.map((t) => (
            <div className="row" key={t.id}>
              <button
                disabled={!!rows.length}
                onClick={() => reset(JSON.parse(t.v.schema))}
              >
                Load {t.v.title}
              </button>
              <button onClick={() => remove(t)}>Delete template</button>
            </div>
          ))}
        </details>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            commit([...rows, Array.from(new FormData(f).values(), String)]);
            f.reset();
            (f.elements[0] as HTMLInputElement).focus();
          }}
        >
          <div className="grid">
            {cols.map((c, i) => (
              <label key={i}>
                {c.name}
                <input
                  name={String(i)}
                  required={c.required}
                  defaultValue={c.fallback}
                />
              </label>
            ))}
          </div>
          <button>Add row</button>
        </form>
        <label>
          Import spreadsheet
          <input
            type="file"
            accept=".csv,.tsv,.xlsx"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) parse(f);
              e.target.value = "";
            }}
          />
        </label>
        <label>
          Paste table including headers
          <textarea value={paste} onChange={(e) => text(e.target.value)} />
        </label>
        <button
          disabled={!paste}
          onClick={() => parse(new File([paste], "paste.csv"))}
        >
          Preview paste
        </button>
        {busy && <button onClick={cancel}>Parsing… Cancel</button>}
        {book.length > 0 && (
          <>
            <label>
              Worksheet
              <select
                value={index}
                onChange={(e) => {
                  show(undefined);
                  pick(+e.target.value);
                  assign([]);
                }}
              >
                {book.map((b, i) => (
                  <option key={i} value={i}>
                    {b.sheet}
                  </option>
                ))}
              </select>
            </label>
            <pre>
              {data
                .slice(0, 4)
                .map((r) => r.join(" | "))
                .join("\n")}
            </pre>
            <button
              disabled={!!rows.length || !headers.length}
              onClick={() => reset(headers.map(column))}
            >
              Use source columns
            </button>
            <div className="grid">
              {cols.map((c, i) => (
                <label key={i}>
                  Map {c.name}
                  <select
                    value={map[i] ?? i}
                    onChange={(e) =>
                      assign(
                        cols.map((_, j) =>
                          j === i ? +e.target.value : (map[j] ?? j),
                        ),
                      )
                    }
                  >
                    {headers.map((h, j) => (
                      <option key={j} value={j}>
                        {h}
                      </option>
                    ))}
                    <option value={-1}>Default</option>
                  </select>
                </label>
              ))}
            </div>
            <p>
              {mapped.length} incoming · {diff.added.length} new ·{" "}
              {diff.changed.length} changed · {diff.missing.length} unmatched
              existing by selected key. Compare with unique keys.
            </p>
            <details>
              <summary>Compare keys</summary>
              <pre>
                {Object.entries(diff)
                  .map(
                    ([label, list]) =>
                      label + " · " + list.map((r) => r[key]).join(", "),
                  )
                  .join("\n")}
              </pre>
            </details>
            <div className="row">
              <button onClick={() => show([...rows, ...mapped])}>
                Preview append
              </button>
              <button onClick={() => show([...rows, ...diff.added])}>
                Merge new keys
              </button>
            </div>
          </>
        )}
      </section>
      <section>
        <h2>Review & clean</h2>
        <Pipeline
          key={JSON.stringify(cols)}
          cols={cols}
          rows={rows}
          show={show}
        />
        <div className="grid">
          <label>
            Match / duplicate key
            <select value={key} onChange={(e) => match(+e.target.value)}>
              {options}
            </select>
          </label>
          <label>
            Key contains
            <input value={pattern} onChange={(e) => rule(e.target.value)} />
          </label>
          <label>
            Set column
            <select value={target} onChange={(e) => change(+e.target.value)}>
              {options}
            </select>
          </label>
          <label>
            Replacement
            <input value={value} onChange={(e) => replace(e.target.value)} />
          </label>
        </div>
        <div className="row">
          <button
            onClick={() =>
              show(rows.map((r) => r.map((s, i) => clean(s, cols[i]))))
            }
          >
            Normalize spaces, numbers & DD/MM/YYYY
          </button>
          <button
            onClick={() =>
              show(
                rows.map((r) =>
                  r.map((s, i) =>
                    i === target && r[key].includes(pattern) ? value : s,
                  ),
                ),
              )
            }
          >
            Preview bulk rule
          </button>
          <button
            disabled={!old}
            onClick={() => {
              if (old) commit(old);
            }}
          >
            Undo / redo
          </button>
        </div>
        {next && (
          <article>
            <h3>Proposed result · {next.length} rows</h3>
            <pre>
              {next
                .filter((r, i) => r.join("\t") !== rows[i]?.join("\t"))
                .slice(0, 10)
                .map((r) => r.join(" | "))
                .join("\n")}
            </pre>
            <div className="row">
              <button className="primary" onClick={() => commit(next)}>
                Apply preview
              </button>
              <button onClick={() => show(undefined)}>Cancel preview</button>
            </div>
          </article>
        )}
        <label>
          Filter table
          <input
            value={find}
            onChange={(e) => {
              search(e.target.value);
              page(0);
            }}
          />
        </label>
        <p>
          {filtered.length} shown · {errors} invalid ·{" "}
          {Array.from(counts.values()).filter((v) => v > 1).length} duplicate
          groups
        </p>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {cols.map((c, j) => (
                  <th key={j}>
                    <button onClick={() => order(j)}>Sort {c.name}</button>
                  </th>
                ))}
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(offset, offset + 40).map(({ r, i }) => (
                <tr key={i}>
                  {r.map((s, j) => (
                    <td key={j}>
                      <input
                        style={{ minWidth: 120 }}
                        aria-label={cols[j].name + " row " + (i + 1)}
                        value={s}
                        onKeyDown={(e) => {
                          if (e.key !== "Enter") return;
                          const tr = e.currentTarget.closest("tr");
                          const next = e.shiftKey
                            ? tr?.previousElementSibling
                            : tr?.nextElementSibling;
                          const input = next?.querySelectorAll("input")[j];
                          if (input) {
                            e.preventDefault();
                            input.focus();
                            input.select();
                          }
                        }}
                        onChange={(e) => {
                          show(undefined);
                          update(
                            rows.map((a, k) =>
                              k === i
                                ? a.map((v, b) =>
                                    b === j ? e.target.value : v,
                                  )
                                : a,
                            ),
                          );
                        }}
                      />
                      {!valid(s, cols[j]) && "Invalid"}
                    </td>
                  ))}
                  <td>
                    {(counts.get(r[key]) || 0) > 1 ? "Duplicate" : ""}
                    <button
                      onClick={() => commit(rows.filter((_, j) => j !== i))}
                    >
                      Remove row
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="row">
          <button disabled={!offset} onClick={() => page(offset - 40)}>
            Previous
          </button>
          <button
            disabled={offset + 40 >= filtered.length}
            onClick={() => page(offset + 40)}
          >
            Next
          </button>
        </div>
        <details>
          <summary>Key frequency · first 10 groups</summary>
          {[...counts].slice(0, 10).map(([k, v]) => (
            <p key={k}>
              {k} <progress aria-label="Count" value={v} max={rows.length} />{" "}
              {v}
            </p>
          ))}
        </details>
        <div className="grid">
          <label>
            Filename
            <input value={name} onChange={(e) => rename(e.target.value)} />
          </label>
          <label>
            Sheet name
            <input
              value={tab}
              maxLength={31}
              onChange={(e) => sheetName(e.target.value)}
            />
          </label>
        </div>
        <div className="row">
          {cols.map((c, i) => (
            <label className="row" key={i}>
              <input
                type="checkbox"
                checked={!omit.includes(i)}
                onChange={() =>
                  skip(
                    omit.includes(i)
                      ? omit.filter((n) => n !== i)
                      : [...omit, i],
                  )
                }
              />
              {c.name}
            </label>
          ))}
        </div>
        <div className="row">
          {["CSV", "XLSX"].map((f) => (
            <button
              key={f}
              disabled={
                !!errors || !active.length || !filtered.length || !name || !tab
              }
              onClick={() => download(f)}
            >
              Export {f}
            </button>
          ))}
          <button
            onClick={() => {
              if (confirm("Clear all session rows, drafts and imports?"))
                location.reload();
            }}
          >
            Clear session
          </button>
        </div>
      </section>
    </>
  );
}
