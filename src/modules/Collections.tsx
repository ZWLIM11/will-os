import { completionDate, completed } from "./activity";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Records,
  title,
  date,
  notes,
  tags,
  type Field,
} from "../components/Records";
import { useRows, sheet, type Row } from "../database/store";
import { day, usePref } from "../app/prefs";
import { cash, rm, sen } from "./money";
import { Documents } from "./Documents";
const rating: Field = ["rating", "Rating out of five", "number"];
const score = (s: string) => !s || (+s >= 0 && +s <= 5);
export function Entertainment() {
  return (
    <>
      <p>
        Track what you watch, read and play. Record your progress in episodes,
        pages or hours.
      </p>
      <Records
        kind="media"
        caption="Media item"
        fields={[
          title,
          date,
          ["type", "Format", ["Movie", "Series", "Book", "Steam game", "Game"]],
          [
            "status",
            "List",
            ["Planned", "In progress", "Completed", "Paused", "Dropped"],
          ],
          ["progress", "Progress", "number"],
          ["total", "Total units", "number"],
          ["unit", "Measure", ["Episodes", "Pages", "Hours", "Percent"]],
          rating,
          ["finished", "Completed on", "date"],
          tags,
          notes,
        ]}
        validate={(v) =>
          !score(v.rating)
            ? "Rate from 0 to 5."
            : v.status === "Completed" && !v.finished
              ? "Add the completion date."
              : v.total && +v.progress > +v.total
                ? "Progress exceeds total."
                : ""
        }
        summary={(rows) => (
          <section>
            <h2>My lists</h2>
            <div className="row">
              {["Planned", "In progress", "Completed", "Paused", "Dropped"].map(
                (s) => (
                  <span className="chip" key={s}>
                    {s} · {rows.filter((r) => r.v.status === s).length}
                  </span>
                ),
              )}
            </div>
          </section>
        )}
      >
        {({ v }) => (
          <>
            <p>
              {v.status} · {v.progress || 0} / {v.total || "?"} {v.unit} ·{" "}
              {v.rating ? v.rating + "/5" : "Unrated"} {v.finished}
            </p>
            {Number(v.total) > 0 && (
              <progress
                aria-label="Progress"
                value={Number(v.progress)}
                max={Number(v.total)}
              />
            )}
            <p>
              {v.tags} · {v.notes}
            </p>
          </>
        )}
      </Records>
    </>
  );
}
export function Inventory() {
  const masked = usePref("privacy", "true") === "true",
    receipts = useRows("receipt"),
    photos = useRows("photo");
  return (
    <>
      <p>
        Upload a receipt here, or a photo in{" "}
        <Link to="/app/archive">Archive</Link>, then choose it when adding an
        item. Use encrypted backup to transfer attachments and records together.
      </p>
      {masked ? (
        <section>
          To manage purchases and receipts, turn off Privacy mode in{" "}
          <Link to="/app/life/finance">Finance</Link>.
        </section>
      ) : (
        <>
          <Records
            kind="inventory"
            caption="Possession"
            fields={[
              title,
              date,
              [
                "type",
                "Category",
                ["Clothing", "Electronics", "Accessories", "Other"],
              ],
              ["amount", "Purchase price (MYR)", "number"],
              ["warranty", "Warranty expires", "date"],
              ["receipt", "Receipt", ["", ...receipts.map((r) => r.id)]],
              ["photo", "Archive picture", ["", ...photos.map((r) => r.id)]],
              tags,
              notes,
            ]}
            optionLabel={(_, id) =>
              [...receipts, ...photos].find((r) => r.id === id)?.v.title ||
              "None"
            }
            validate={(v) =>
              v.warranty && v.warranty < v.date
                ? "Check the warranty date."
                : ""
            }
            summary={(rows) => (
              <p>
                {rows.length} items ·{" "}
                {rm(rows.reduce((n, r) => n + sen(r.v.amount), 0))} in recorded
                purchases
              </p>
            )}
          >
            {({ v }) => {
              const file = receipts.find((r) => r.id === v.receipt),
                photo = photos.find((r) => r.id === v.photo);
              return (
                <>
                  <p>
                    {v.amount ? rm(sen(v.amount)) : "Price unknown"} ·{" "}
                    {v.warranty ? "Warranty " + v.warranty : "No warranty date"}
                  </p>
                  <p>
                    {v.tags} {v.notes}
                  </p>
                  {photo && (
                    <img
                      style={{ maxWidth: 180 }}
                      loading="lazy"
                      src={photo.v.file}
                      alt={v.title}
                    />
                  )}
                  {file ? (
                    <a download="receipt.pdf" href={file.v.file}>
                      Receipt · {file.v.title}
                    </a>
                  ) : (
                    v.receipt && <p>Receipt no longer available</p>
                  )}
                </>
              );
            }}
          </Records>
          <Documents kind="receipt" />
        </>
      )}
    </>
  );
}
function PlacesMap({ rows }: { rows: Row[] }) {
  const points = rows.filter((r) => r.v.lat && r.v.lon);
  return (
    <section>
      <h2>My places</h2>
      <p>
        Offline longitude and latitude grid · north is up. Select a numbered
        location below to open it. No map requests.
      </p>
      {points.length ? (
        <>
          <svg
            className="places"
            viewBox="0 0 720 360"
            role="img"
            aria-label="Locations plotted from manual coordinates"
          >
            {Array.from({ length: 13 }, (_, i) => (
              <path
                key={i}
                d={"M" + 60 * i + " 0v360 M0 " + 60 * i + "h720"}
                stroke="currentColor"
                opacity={i === 3 || i === 6 ? 0.5 : 0.18}
              />
            ))}
            {points.map((r, i) => (
              <g
                key={r.id}
                transform={
                  "translate(" +
                  (360 + 2 * Number(r.v.lon)) +
                  " " +
                  (180 - 2 * Number(r.v.lat)) +
                  ")"
                }
              >
                <circle r="10" fill="var(--ink)" />
                <text textAnchor="middle" y="4" fontSize="12" fill="var(--bg)">
                  {i + 1}
                </text>
              </g>
            ))}
          </svg>
          <ol>
            {points.map((r) => (
              <li key={r.id}>
                <a href={"#" + r.id}>
                  {r.v.title} · {r.v.lat}, {r.v.lon}
                </a>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p>Add coordinates to plot a visit.</p>
      )}
      <p>
        Recorded spending · {rm(rows.reduce((n, r) => n + sen(r.v.amount), 0))}.
        These amounts stay separate from your ledger.
      </p>
    </section>
  );
}
export function Places() {
  const hidden = usePref("privacy", "true") === "true";
  return (
    <>
      <p>
        Build trip itineraries in{" "}
        <Link to="/app/life/planner">Personal tools</Link>. Log visits and meals
        below.
      </p>
      <Records
        kind="place"
        caption="Visit"
        masked={hidden}
        fields={[
          title,
          date,
          ["type", "Visit type", ["Restaurant", "Sight", "Stay", "Other"]],
          ["location", "Town or city"],
          ["trip", "Trip name"],
          rating,
          ["amount", "Spent (MYR)", "number"],
          ["lat", "Latitude (−90 to 90)"],
          ["lon", "Longitude (−180 to 180)"],
          tags,
          notes,
        ]}
        validate={(v) =>
          !score(v.rating)
            ? "Rate from 0 to 5."
            : !!v.lat !== !!v.lon ||
                Math.abs(+v.lat) > 90 ||
                Math.abs(+v.lon) > 180
              ? "Supply a valid pair of coordinates or leave both blank."
              : ""
        }
        summary={(rows) => <PlacesMap rows={rows} />}
      />
    </>
  );
}
export function metrics(
  rows: Row[],
  period: string,
  masked: boolean,
  excluded: string[] = [],
) {
  const subset = rows.filter(
      (r) => !excluded.includes(r.kind) && completionDate(r).startsWith(period),
    ),
    money = subset.filter((r) => r.kind === "finance"),
    totals = cash(money);
  const minutes = (kind: string) => {
    const logs = subset.filter(
      (r) =>
        r.kind === kind &&
        (kind !== "fitness" || ["Gym", "Badminton"].includes(r.v.type)),
    );
    return logs.length
      ? String(
          logs.reduce(
            (s, r) => s + Number(r.v.minutes || r.v.duration || 0),
            0,
          ),
        ) + " min"
      : "No logs";
  };
  return [
    [
      "finance",
      "Income",
      masked ? "Hidden" : money.length ? rm(totals.income) : "No entries",
    ],
    [
      "finance",
      "Expenses",
      masked ? "Hidden" : money.length ? rm(totals.expenses) : "No entries",
    ],
    ["fitness", "Training", minutes("fitness")],
    ["learning", "Learning", minutes("learning")],
    [
      "project",
      "Project records",
      String(subset.filter((r) => r.kind === "project").length),
    ],
    [
      "skill",
      "Milestones",
      String(
        subset.filter(
          (r) =>
            (r.kind === "skill" && r.v.type === "Milestone") ||
            (r.kind === "memory" && r.v.type === "Achievement"),
        ).length,
      ),
    ],
    ["agenda", "Tasks done", String(completed(subset).length)],
  ]
    .filter(([kind]) => !excluded.includes(kind))
    .map(([, title, value]) => [title, value]);
}
const groups = [
  ["Tasks", "agenda"],
  ["Learning", "learning"],
  ["Training", "fitness"],
  ["Finances", "finance"],
  ["Projects", "project"],
  ["Milestones", "skill", "memory"],
];
export function Analytics() {
  const [hidden, hide] = useState<string[]>([]);

  const [month, pick] = useState(day().slice(0, 7)),
    [annual, toggle] = useState(false);
  const masked = usePref("privacy", "true") === "true",
    rows = useRows([
      "learning",
      "fitness",
      "finance",
      "skill",
      "memory",
      "project",
      "agenda",
    ]);
  const period = annual ? month.slice(0, 4) : month,
    values = metrics(rows, period, masked, hidden);
  const months = Array.from(
    { length: 12 },
    (_, i) => period + "-" + String(i + 1).padStart(2, "0"),
  );
  const totals = new Map<string, number>();
  if (annual)
    for (const r of rows) {
      if (
        hidden.includes(r.kind) ||
        (masked && r.kind === "finance") ||
        (r.kind === "agenda" && r.v.status !== "Done") ||
        (r.kind === "memory" && r.v.type !== "Achievement") ||
        (r.kind === "skill" && r.v.type !== "Milestone") ||
        (r.kind === "fitness" && !["Gym", "Badminton"].includes(r.v.type))
      )
        continue;
      const key = completionDate(r).slice(0, 7);
      totals.set(key, (totals.get(key) || 0) + 1);
    }
  const withData = months.filter((m) => totals.has(m));

  return (
    <section>
      <div className="between">
        <h2>
          {annual ? "Annual Wrapped" : "Monthly summary"} · {period}
        </h2>
        <label>
          Report month
          <input
            type="month"
            value={month}
            onChange={(e) => pick(e.target.value || day().slice(0, 7))}
          />
        </label>
      </div>
      <div className="row">
        <button aria-pressed={!annual} onClick={() => toggle(false)}>
          Monthly
        </button>
        <button aria-pressed={annual} onClick={() => toggle(true)}>
          Annual
        </button>
        <Link to="/app/archive">Time Machine ↗</Link>
      </div>
      <details>
        <summary>Summary categories</summary>
        <p>
          These choices apply to this view and its CSV until you leave
          Analytics.
        </p>
        {groups.map(([label, ...kinds]) => (
          <label key={label} className="row">
            <input
              type="checkbox"
              checked={!hidden.includes(kinds[0])}
              onChange={(e) =>
                hide(
                  e.target.checked
                    ? hidden.filter((k) => !kinds.includes(k))
                    : [...hidden, ...kinds],
                )
              }
            />
            {label}
          </label>
        ))}
      </details>
      {annual && (
        <section>
          <h3>Personal Wrapped</h3>
          <p>
            Visible activity · {withData.length} of 12 months. Missing months
            may reflect incomplete tracking.{" "}
            {masked && "Masked finances are excluded from coverage."}
          </p>
          <div className="row">
            {months.map((m, i) => (
              <button
                key={m}
                aria-label={
                  "Open " +
                  m +
                  " · " +
                  (totals.get(m) || 0) +
                  (totals.get(m) === 1 ? " record" : " records")
                }
                onClick={() => {
                  pick(m);
                  toggle(false);
                }}
              >
                {
                  [
                    "Jan",
                    "Feb",
                    "Mar",
                    "Apr",
                    "May",
                    "Jun",
                    "Jul",
                    "Aug",
                    "Sep",
                    "Oct",
                    "Nov",
                    "Dec",
                  ][i]
                }{" "}
                · {totals.get(m) || "—"}
              </button>
            ))}
          </div>
        </section>
      )}
      {!values.length && <p>Select a category to see the summary.</p>}
      <div className="grid">
        {values.map(([key, value]) => (
          <article key={key}>
            <small>{key}</small>
            <h3>{value}</h3>
          </article>
        ))}
      </div>
      <p>
        Local entries by recorded date. Tasks use completion dates, or due dates
        for older entries. Income includes recorded net salary. Training uses
        gym and badminton minutes. Learning uses study logs. Milestones include
        career milestones and memory achievements. Projects count records dated
        in the period. Missing logs can leave totals incomplete.
      </p>
      <button
        disabled={!values.length}
        onClick={() =>
          sheet(
            [["Metric", period], ...values],
            "CSV",
            "summary-" + period,
          ).catch(() => alert("Export failed"))
        }
      >
        Save summary CSV
      </button>
    </section>
  );
}
