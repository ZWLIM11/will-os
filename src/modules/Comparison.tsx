import { useState } from "react";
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
export function Comparison({ local, incoming }: { local: Row; incoming: Row }) {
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
      {shown &&
        fields.map((field) => (
          <div key={field}>
            <h4>{field}</h4>
            <dl style={{ whiteSpace: "pre-wrap" }}>
              <dt>On this device</dt>
              <dd>{display(local.v[field])}</dd>
              <dt>In this file</dt>
              <dd>{display(incoming.v[field])}</dd>
            </dl>
          </div>
        ))}
    </div>
  );
}
