import { useState } from "react";
import type { Row } from "../database/store";
export function IncomingReview({
  rows,
  skipped,
  skip,
  full,
  masked,
}: {
  rows: Row[];
  skipped: Set<string>;
  skip: (v: Set<string>) => void;
  full: boolean;
  masked: boolean;
}) {
  const [index, page] = useState(0);
  const start = Math.min(index, Math.floor((rows.length - 1) / 20) * 20);
  return (
    <details className="queue-review">
      <summary>
        Review {rows.length} file-only records · deletion history uncertain
      </summary>
      <p>
        These items may be new or previously deleted. This browser has limited
        history.{" "}
        {full
          ? "Replacement includes them all. Switch to merge to skip individual items."
          : "Uncheck any you want to leave out. Items missing from the backup stay in this browser."}
      </p>
      {rows.slice(start, start + 20).map((r) => (
        <label className="row" key={r.id}>
          <input
            type="checkbox"
            checked={full || !skipped.has(r.id)}
            disabled={full}
            onChange={(e) => {
              const next = new Set(skipped);
              if (e.target.checked) next.delete(r.id);
              else next.add(r.id);
              skip(next);
            }}
          />
          Include {r.kind} ·{" "}
          {masked ? "Private item " + r.id.slice(0, 8) : r.v.title} · {r.v.date}
        </label>
      ))}
      {rows.length > 20 && (
        <div className="row">
          <button disabled={!start} onClick={() => page(start - 20)}>
            Previous items
          </button>
          <span>
            {start + 1}–{Math.min(rows.length, start + 20)} of {rows.length}
          </span>
          <button
            disabled={start + 20 >= rows.length}
            onClick={() => page(start + 20)}
          >
            Next items
          </button>
        </div>
      )}
    </details>
  );
}
