import { useState } from "react";
import { useRows, save, remove } from "../database/store";
import { type Step, pipeline, type Column } from "./transform";
import { day } from "../app/prefs";
export function Pipeline({
  cols,
  rows,
  show,
}: {
  cols: Column[];
  rows: string[][];
  show: (data: string[][] | undefined) => void;
}) {
  const workflows = useRows("workflow"),
    [index, pick] = useState(0),
    [op, select] = useState<Step["op"]>("normalize"),
    [steps, change] = useState<Step[]>([]),
    [title, name] = useState(""),
    [msg, report] = useState("");
  function set(steps: Step[]) {
    show(undefined);
    change(steps);
    report("");
  }
  const schema = JSON.stringify(cols.map((c) => [c.name, c.type]));
  return (
    <details>
      <summary>Cleaning workflow</summary>
      <p>
        Run in order on the current rows. Save column names and steps only.
        Formulas are never executed. Workbook imports use values and may contain
        stale cached results.
      </p>
      <div className="grid">
        <label>
          Workflow column
          <select value={index} onChange={(e) => pick(+e.target.value)}>
            {cols.map((c, i) => (
              <option key={i} value={i}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Transform
          <select
            value={op}
            onChange={(e) => select(e.target.value as Step["op"])}
          >
            {["normalize", "trim", "uppercase", "lowercase", "fill"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </label>
      </div>
      <button
        disabled={!cols[index] || steps.length >= 12}
        onClick={() => set([...steps, { op, index }])}
      >
        Add step
      </button>
      <ol>
        {steps.map((s, i) => (
          <li key={i}>
            {cols[s.index]?.name} · {s.op}{" "}
            <button onClick={() => set(steps.filter((_, j) => i !== j))}>
              Remove step
            </button>
          </li>
        ))}
      </ol>
      <label>
        Workflow name
        <input
          value={title}
          maxLength={120}
          onChange={(e) => name(e.target.value)}
        />
      </label>
      <div className="row">
        <button
          disabled={!steps.length || !rows.length}
          onClick={() => {
            try {
              show(pipeline(rows, cols, steps));
              report("Review proposed changes below.");
            } catch {
              report("Check column definitions.");
            }
          }}
        >
          Preview workflow
        </button>
        <button
          disabled={!steps.length || !title.trim()}
          onClick={async () => {
            try {
              pipeline([], cols, steps);
              await save("workflow", {
                title,
                date: day(),
                schema,
                steps: JSON.stringify(steps),
              });
              report("Workflow saved.");
            } catch {
              report("Check columns or storage.");
            }
          }}
        >
          Save workflow
        </button>
      </div>
      {workflows.map((r) => (
        <div key={r.id} className="row">
          <button
            disabled={r.v.schema !== schema}
            onClick={() => {
              try {
                const s = JSON.parse(r.v.steps);
                pipeline([], cols, s);
                set(s);
                name(r.v.title);
              } catch {
                report("Invalid steps.");
              }
            }}
          >
            Use {r.v.title}
          </button>
          {r.v.schema !== schema && "Match the saved columns first."}
          <button onClick={() => remove(r)}>Delete workflow</button>
        </div>
      ))}
      <p role="status">{msg}</p>
    </details>
  );
}
