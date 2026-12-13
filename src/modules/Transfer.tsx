import { useFresh } from "../app/Session";
import { useState } from "react";
import {
  useRows,
  kinds,
  reconcile,
  mergeRecords,
  type Row,
  type Kind,
} from "../database/store";
import { unseal } from "../database/crypto";
export function Transfer() {
  const verify = useFresh();
  const rows = useRows(),
    [chosen, select] = useState<Kind[]>([]),
    [password, edit] = useState(""),
    [data, load] = useState<Row[]>(),
    [original, snapshot] = useState<Row[]>([]),
    [approved, allow] = useState<string[]>([]),
    [msg, report] = useState("");
  const incoming = data?.filter((r) => chosen.includes(r.kind)) || [];
  const { additions, conflicts } = reconcile(original, incoming);
  function reset() {
    load(undefined);
    allow([]);
    edit("");
    select([]);
    snapshot([]);
  }
  return (
    <details>
      <summary>Merge from another device</summary>
      <p>
        Manual, encrypted file transfer only. Export selected records on the
        source. Move the .will file privately. No automatic deletions. A
        previously deleted record could return. Back up this device first.
      </p>
      <label>
        Transfer passphrase
        <input
          type="password"
          autoComplete="off"
          value={password}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      <label>
        Open transfer
        <input
          type="file"
          accept=".will"
          disabled={password.length < 12}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file || !(await verify("Open encrypted transfer"))) return;
            try {
              const decoded = await unseal(file, password);
              reconcile(rows, decoded.rows);
              reset();
              snapshot(rows);
              load(decoded.rows);
              report("Choose modules to merge.");
            } catch {
              reset();
              report("Could not verify this file.");
            }
          }}
        />
      </label>
      {data && (
        <>
          <div className="grid">
            {kinds
              .filter((k) => data.some((r) => r.kind === k))
              .map((k) => (
                <label key={k} className="row">
                  <input
                    type="checkbox"
                    checked={chosen.includes(k)}
                    onChange={() => {
                      allow([]);
                      select(
                        chosen.includes(k)
                          ? chosen.filter((c) => c !== k)
                          : [...chosen, k],
                      );
                    }}
                  />
                  Merge {k}
                </label>
              ))}
          </div>
          <p>
            {additions.length} new · {conflicts.length} conflicts. Keep local
            unless selected below.
          </p>
          {conflicts.map((r) => (
            <label className="row" key={r.id}>
              <input
                type="checkbox"
                checked={approved.includes(r.id)}
                onChange={() =>
                  allow(
                    approved.includes(r.id)
                      ? approved.filter((id) => id !== r.id)
                      : [...approved, r.id],
                  )
                }
              />
              Use incoming {r.kind} · {r.v.title} · {r.updated} over{" "}
              {original.find((a) => a.id === r.id)?.updated}
            </label>
          ))}
          <div className="row">
            <button
              disabled={!approved.length && !additions.length}
              onClick={async () => {
                if (
                  !confirm(
                    "Add " +
                      additions.length +
                      " and overwrite " +
                      approved.length +
                      " selected conflicts?",
                  )
                )
                  return;
                try {
                  if (!(await verify("Merge records"))) return;
                  await mergeRecords(original, incoming, approved);
                  report("Merged successfully");
                  reset();
                } catch {
                  report(
                    "Data changed or insufficient storage. Reopen transfer.",
                  );
                }
              }}
            >
              Confirm merge
            </button>
            <button onClick={reset}>Discard transfer</button>
          </div>
        </>
      )}
      <p role="status">{msg}</p>
    </details>
  );
}
