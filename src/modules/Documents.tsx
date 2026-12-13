import { useState } from "react";
import { day } from "../app/prefs";
import { save, useRows, remove, type Kind } from "../database/store";
export function fileValue(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
export function Documents({ kind = "document" }: { kind?: Kind }) {
  const rows = useRows(kind),
    [label, update] = useState(""),
    [date, pick] = useState(day()),
    [q, search] = useState("");
  return (
    <section>
      <h2>{kind === "receipt" ? "Private receipts" : "Documents"}</h2>
      <div className="grid">
        <label>
          Collection
          <input value={label} onChange={(e) => update(e.target.value)} />
        </label>
        <label>
          Document date
          <input
            value={date}
            type="date"
            onChange={(e) => pick(e.target.value)}
          />
        </label>
        <label>
          Save PDF · 4 MB limit
          <input
            type="file"
            accept="application/pdf"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                if (
                  f.size > 4000000 ||
                  f.type !== "application/pdf" ||
                  (await f.slice(0, 5).text()) !== "%PDF-"
                )
                  throw Error();
                await save(kind, {
                  title: f.name,
                  date,
                  label,
                  file: await fileValue(f),
                });
              } catch {
                alert("Use a valid PDF, date and available storage.");
              }
            }}
          />
        </label>
      </div>
      <label>
        Find documents
        <input value={q} onChange={(e) => search(e.target.value)} />
      </label>
      {rows
        .filter((r) =>
          (r.v.label + r.v.title + r.v.date)
            .toLowerCase()
            .includes(q.toLowerCase()),
        )
        .map((r) => (
          <article key={r.id}>
            <p>
              {r.v.date} · {r.v.label} · {r.v.title}
            </p>
            <div className="row">
              <button
                onClick={() => {
                  const u = URL.createObjectURL(
                    new Blob(
                      [
                        Uint8Array.from(atob(r.v.file.split(",")[1]), (c) =>
                          c.charCodeAt(0),
                        ),
                      ],
                      { type: "application/pdf" },
                    ),
                  );
                  window.open(u, "_blank", "noopener,noreferrer");
                  setTimeout(() => URL.revokeObjectURL(u), 60000);
                }}
              >
                View PDF
              </button>
              <a
                download="document.pdf"
                href={
                  r.v.file.startsWith("data:application/pdf;base64,")
                    ? r.v.file
                    : undefined
                }
              >
                Download
              </a>
              <button onClick={() => remove(r)}>Delete</button>
            </div>
          </article>
        ))}
    </section>
  );
}
