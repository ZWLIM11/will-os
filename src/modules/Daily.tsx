import { CalendarOverview } from "./Calendar";
import { completionDate, completed } from "./activity";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowUpRight } from "lucide-react";
import { useRows, type Row } from "../database/store";
import { day, usePref, set } from "../app/prefs";
import { capture, captures } from "./Capture";
import { cash, rm, net } from "./money";
import { useLayout } from "../app/prefs";
import { complete, undoCompletion } from "../database/store";
const widgets = [
  "Agenda",
  "Spending",
  "Learning",
  "Projects",
  "Renewals",
  "Activity",
];
function useWidgets() {
  const { profile } = useLayout(),
    key = "daily." + profile;
  const defaults =
    profile === "Developer"
      ? [2, 3, 0, 5, 1, 4]
      : profile === "Professional"
        ? [0, 3, 2, 5, 1, 4]
        : [0, 1, 2, 3, 4, 5];
  const order = usePref(key, defaults.join(","))
    .split(",")
    .filter(Boolean)
    .map(Number)
    .filter((i) => !!widgets[i]);
  return {
    order,
    save: (ids: number[]) => set(key, ids.join(",")),
    reset: () => set(key, defaults.join(",")),
  };
}
export function WidgetSettings() {
  const { order, save, reset } = useWidgets();
  return (
    <details>
      <summary>Daily widgets</summary>
      {order.map((id, i) => (
        <div className="between" key={id}>
          {widgets[id]}
          <div className="row">
            <button
              disabled={!i}
              onClick={() => save([id, ...order.filter((x) => x !== id)])}
            >
              Pin first
            </button>
            <button
              disabled={!i}
              onClick={() => {
                const copy = [...order];
                copy.splice(i - 1, 0, ...copy.splice(i, 1));
                save(copy);
              }}
            >
              Move up
            </button>
            <button onClick={() => save(order.filter((x) => x !== id))}>
              Hide
            </button>
          </div>
        </div>
      ))}
      <div className="row">
        {widgets.map((w, i) =>
          order.includes(i) ? null : (
            <button key={w} onClick={() => save([...order, i])}>
              Show {w}
            </button>
          ),
        )}
        <button onClick={reset}>Reset widgets</button>
      </div>
    </details>
  );
}
function Week({ today, rows }: { today: string; rows: Row[] }) {
  const counts = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.parse(today) - (6 - i) * 86400000)
      .toISOString()
      .slice(0, 10);
    const list = rows.filter((r) => completionDate(r) === date);
    return {
      date,
      count: list.filter((r) =>
        r.kind === "agenda"
          ? r.v.status === "Done"
          : ["note", "journal", "learning", "fitness"].includes(r.kind),
      ).length,
    };
  });
  const max = Math.max(1, ...counts.map((x) => x.count));
  return (
    <>
      <div className="week">
        {counts.map((x) => (
          <div key={x.date}>
            <strong>{x.count}</strong>
            <div className="bar">
              <span style={{ height: (100 * x.count) / max + "%" }} />
            </div>
            <small>{x.date.slice(5)}</small>
          </div>
        ))}
      </div>
      <details>
        <summary>
          Seven days · {counts.reduce((s, x) => s + x.count, 0)} records
        </summary>
        <p>
          Notes, journals, workouts, learning sessions and completed tasks by
          record date, using completion dates where available.
        </p>
        <table>
          <caption>Activity by day</caption>
          <tbody>
            {counts.map((x) => (
              <tr key={x.date}>
                <th scope="row">{x.date}</th>
                <td>{x.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
export function Daily() {
  const [change, remember] = useState<Awaited<ReturnType<typeof complete>>>();
  const { order } = useWidgets(),
    { hidden } = useLayout(),
    [now, clock] = useState(new Date()),
    zone = usePref("zone", "Asia/Kuala_Lumpur"),
    today = day(now, zone),
    [month, pick] = useState(today.slice(0, 7)),
    masked = usePref("privacy", "true") === "true";
  useEffect(() => {
    const interval = setInterval(() => clock(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);
  const hour = Number(
    now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      timeZone: zone,
    }),
  );
  const rows = useRows([
    "agenda",
    "note",
    "finance",
    "learning",
    "journal",
    "project",
    "fitness",
  ]);
  const agenda = rows.filter((r) => r.kind === "agenda").reverse(),
    due = agenda.filter((r) => r.v.date === today),
    active = agenda
      .filter((r) => r.v.status !== "Done")
      .sort((a, b) => (a.v.date + a.v.time).localeCompare(b.v.date + b.v.time));
  const spending = rows.filter(
      (r) =>
        r.kind === "finance" &&
        r.v.type === "Expense" &&
        r.v.date.startsWith(month),
    ),
    projects = rows.filter((r) => r.kind === "project"),
    notes = rows.filter((r) => r.kind === "note"),
    learning = rows.filter(
      (r) => r.kind === "learning" && r.v.date.startsWith(today.slice(0, 7)),
    );
  const renewals = rows
    .filter((r) => r.kind === "finance" && r.v.type === "Subscription")
    .reverse();
  const updated = rows
    .map((r) => r.updated)
    .sort()
    .at(-1);
  function list(items: Row[], base: string, empty: string) {
    return items.length ? (
      items.slice(0, 3).map((r) => (
        <p key={r.id}>
          <Link to={base + "#" + r.id}>
            {masked ? "Private record" : r.v.title} · {r.v.date}
          </Link>
        </p>
      ))
    ) : (
      <Link to={base}>{empty} ↗</Link>
    );
  }
  const finished = completed(agenda, today, today);
  const cards = [
    <>
      <h3>
        {due.length
          ? `${due.filter((r) => r.v.status === "Done").length} of ${due.length} complete today`
          : "No tasks due today"}
      </h3>
      <p>
        {active.filter((r) => r.v.date < today).length} overdue · {today}
      </p>
      <p>{finished.length} completed today</p>
      <CalendarOverview />
      {change && (
        <button
          onClick={async () => {
            try {
              await undoCompletion(change);
              remember(undefined);
            } catch {
              alert(
                "The task or next occurrence changed. Review it in Calendar.",
              );
            }
          }}
        >
          Undo completion
        </button>
      )}
      {active.slice(0, 4).map((r) => (
        <div className="between" key={r.id}>
          <Link to={"/app/life/calendar#" + r.id}>
            {r.v.date < today ? "Overdue · " : ""}
            {r.v.priority === "High" ? "High priority · " : ""}
            {r.v.date === today ? "Today" : r.v.date} {r.v.time} ·{" "}
            {masked ? "Private task" : r.v.title}
          </Link>
          <button
            onClick={() =>
              void complete(r)
                .then(remember)
                .catch(() => alert("Could not update task."))
            }
          >
            Done
          </button>
        </div>
      ))}
      <Link to="/app/life/calendar">
        {active.length ? "Edit in calendar" : "Plan your day"} <ArrowUpRight />
      </Link>
    </>,
    <>
      <label>
        Spending month
        <input
          type="month"
          value={month}
          onChange={(e) => pick(e.target.value || today.slice(0, 7))}
        />
      </label>
      <h3>{masked ? "Amounts hidden" : rm(cash(spending).expenses)}</h3>
      {!masked &&
        spending.slice(0, 2).map((r) => (
          <p key={r.id}>
            {r.v.title} · {rm(net(r.v))}
          </p>
        ))}
      {!masked && (
        <p>
          Today ·{" "}
          {rm(
            cash(
              rows.filter(
                (r) =>
                  r.kind === "finance" &&
                  r.v.date === today &&
                  r.v.type === "Expense",
              ),
            ).expenses,
          )}
        </p>
      )}
      <Link to="/app/life/finance">Open ledger ↗</Link>
    </>,
    <>
      <h3>
        {learning.reduce((s, r) => s + Number(r.v.minutes), 0)} min this month
      </h3>
      <p>Learning sessions and recent notes</p>
      {list(notes, "/app/vault", "Add a note or session")}
    </>,
    <>
      <h3>{projects.length} tracked</h3>
      <p>Manual updates · no live GitHub sync</p>
      {list(projects, "/app/lab/projects", "Register a project")}
    </>,
    <>
      <h3>Subscriptions</h3>
      {masked ? (
        <Link to="/app/life/finance">View private renewals ↗</Link>
      ) : (
        list(renewals, "/app/life/finance", "Add a renewal date")
      )}
    </>,
    <Week today={today} rows={rows} />,
  ];
  return (
    <>
      <div className="between">
        <p>
          Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"} ·{" "}
          {now.toLocaleDateString("en-GB", {
            dateStyle: "full",
            timeZone: zone,
          })}{" "}
          {zone}
        </p>
        <div className="row">
          {(Object.keys(captures) as (keyof typeof captures)[]).map((k) => (
            <button key={k} onClick={() => capture(k)}>
              <Plus />
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="daily">
        {order
          .filter(
            (i) =>
              !hidden.includes(
                ["calendar", "finance", "vault", "projects", "finance", "-"][i],
              ),
          )
          .map((i) => (
            <section key={i} className={i === 0 || i === 5 ? "wide" : ""}>
              <h2>
                <small>{widgets[i]}</small>
              </h2>
              {cards[i]}
            </section>
          ))}
      </div>
      <p>
        <Link to="/app/work/journal">Review today in Journal →</Link>
        <br />
        Local records · {zone} ·{" "}
        {updated
          ? "Last change " +
            new Date(updated).toLocaleString("en-GB", { timeZone: zone })
          : "No activity yet"}
      </p>
    </>
  );
}
