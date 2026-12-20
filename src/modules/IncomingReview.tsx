import { useState } from "react";
import type { Row } from "../database/store";
export function IncomingReview({
  rows,
  included,
  include,
  full,
  masked,
}: {
  rows: Row[];
  included: Set<string>;
  include: (v: Set<string>) => void;
  full: boolean;
  masked: boolean;
}) {
  const [index, page] = useState(0);
  const [reveal, show] = useState(false);
  const start = Math.min(index, Math.floor((rows.length - 1) / 20) * 20);
  return (
    <details className="queue-review">
      <summary>
        Review {rows.length} file-only records · deletion history uncertain
      </summary>
      <p>
        Only in backup. Earlier deletion unknown.{" "}
        {full
          ? "Replacement includes them all. Switch to merge to skip individual items."
          : "Skip by default. Include after review. Items absent from the backup stay in this browser."}
      </p>
      {!full && rows.length > 20 && (
        <p>
          The bulk selection applies to all {rows.length} items across all
          pages.
        </p>
      )}
      <div className="row">
        {masked && (
          <button aria-pressed={reveal} onClick={() => show(!reveal)}>
            {reveal ? "Hide titles" : "Reveal titles"}
          </button>
        )}
        {!full && (
          <>
            <button
              onClick={() =>
                include(new Set([...included, ...rows.map((r) => r.id)]))
              }
            >
              Include all reviewed items ({rows.length})
            </button>
            <button
              onClick={() => {
                const next = new Set(included);
                for (const row of rows) next.delete(row.id);
                include(next);
              }}
            >
              Skip all file-only items
            </button>
          </>
        )}
      </div>
      {rows.slice(start, start + 20).map((r) => (
        <label className="row" key={r.id}>
          <input
            type="checkbox"
            checked={full || included.has(r.id)}
            disabled={full}
            onChange={(e) => {
              const next = new Set(included);
              if (e.target.checked) next.add(r.id);
              else next.delete(r.id);
              include(next);
            }}
          />
          Include {r.kind} ·{" "}
          {masked && !reveal
            ? "Private item " + r.id.slice(0, 8)
            : r.v.title + " · " + r.v.date}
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
