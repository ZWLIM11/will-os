import { Shortcuts } from "./Controls";
import { nextDueMessage } from "./tasks";
import { RecoverySummary } from "./RecoverySummary";
import { CalendarOverview } from "./Calendar";
import { completionDate, completed } from "./activity";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Horizon } from "../components/Horizon";
import {
  CircleCheck,
  Wallet,
  StickyNote,
  BookOpen,
  CalendarDays,
  GraduationCap,
  FolderOpen,
  RefreshCw,
  Activity,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { useRowRead, type Row } from "../database/store";
import { day, usePref, set } from "../app/prefs";
import { capture } from "./Capture";
import { cash, rm, net } from "./money";
import { useLayout } from "../app/prefs";
import { complete, undoCompletion, UndoConflict } from "../database/store";
const captureIcons = {
  Task: CircleCheck,
  Expense: Wallet,
  Note: StickyNote,
  Journal: BookOpen,
};
const widgetIcons = [
  CalendarDays,
  Wallet,
  GraduationCap,
  FolderOpen,
  RefreshCw,
  Activity,
];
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
    profile,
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
  const { order, profile } = useWidgets(),
    { hidden } = useLayout(),
    [now, clock] = useState(new Date()),
    zone = usePref("zone", "Asia/Kuala_Lumpur"),
    zh = usePref("language") === "中文",
    today = day(now, zone),
    [chosenMonth, pick] = useState(""),
    month = chosenMonth || today.slice(0, 7),
    masked = usePref("privacy", "true") === "true";
  useEffect(() => {
    const refresh = () => clock(new Date());
    const interval = setInterval(refresh, 30000);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const { rows, failed, loading } = useRowRead([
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
      .sort((a, b) =>
        (a.v.date + (a.v.time || "24:00")).localeCompare(
          b.v.date + (b.v.time || "24:00"),
        ),
      );
  const scheduled =
    change && active.find((r) => r.id === change.done.v.successor);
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
      <Link to={base}>
        {empty} <ArrowUpRight aria-hidden="true" />
      </Link>
    );
  }
  const finished = completed(agenda, today, today);
  const cards = [
    <>
      <div className="agenda-counts">
        {due.length > 0 && (
          <span>
            {due.filter((r) => r.v.status === "Done").length} of {due.length}{" "}
            complete today
          </span>
        )}
        {active.some((r) => r.v.date < today) && (
          <span>{active.filter((r) => r.v.date < today).length} overdue</span>
        )}
        {finished.length > 0 && <span>{finished.length} completed today</span>}
      </div>
      {!active.some((r) => r.v.date <= today) && (
        <div className="between">
          Nothing due today
          <button onClick={() => capture("Task")}>Add task</button>
        </div>
      )}
      <CalendarOverview />
      {scheduled && <p role="status">{nextDueMessage(scheduled.v.date, zh)}</p>}
      {change && (
        <button
          onClick={async () => {
            try {
              await undoCompletion(change);
              remember(undefined);
            } catch (error) {
              if (!(error instanceof UndoConflict))
                alert("Could not undo. Check storage and try again.");
              else
                alert(
                  error.reason === "linked"
                    ? "Another record is linked to the next occurrence. Nothing was removed."
                    : "The task or next occurrence changed. Review it in Calendar.",
                );
            }
          }}
        >
          Undo completion
        </button>
      )}
      {active.slice(0, 5).map((r) => (
        <div className="today-task" key={r.id}>
          <Link to={"/app/life/calendar#" + r.id}>
            <span>{masked ? "Private task" : r.v.title}</span>
            <span className="due-date">
              {r.v.date < today ? "Overdue · " : ""}
              {r.v.priority === "High" ? "High priority · " : ""}
              {r.v.date === today ? "Today" : r.v.date} {r.v.time}
            </span>
          </Link>
          <button
            onClick={() =>
              void complete(r)
                .then(remember)
                .catch(() => alert("Could not update task."))
            }
          >
            <Check /> Done
          </button>
        </div>
      ))}
      <Link to="/app/life/calendar">
        View all tasks <ArrowUpRight />
      </Link>
    </>,
    <>
      <label>
        Spending month
        <input
          type="month"
          value={month}
          onChange={(e) => pick(e.target.value)}
        />
      </label>
      {chosenMonth && (
        <button onClick={() => pick("")}>
          {zh ? "返回本月" : "Follow current month"}
        </button>
      )}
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
      <Link to="/app/life/finance">
        Open ledger <ArrowUpRight aria-hidden="true" />
      </Link>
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
        <Link to="/app/life/finance">
          View private renewals <ArrowUpRight aria-hidden="true" />
        </Link>
      ) : (
        list(renewals, "/app/life/finance", "Add a renewal date")
      )}
    </>,
    <Week today={today} rows={rows} />,
  ];
  return (
    <>
      <div className="today-head">
        <Horizon />
        <div className="day-title">
          <h1 tabIndex={-1}>Today</h1>
          <select
            className="today-profile"
            aria-label="Profile"
            value={profile}
            onChange={(e) => set("profile", e.target.value)}
          >
            {["Personal", "Professional", "Developer"].map((label) => (
              <option key={label}>{label}</option>
            ))}
          </select>
          <span>
            {now.toLocaleDateString("en-GB", {
              dateStyle: "full",
              timeZone: zone,
            })}
          </span>
        </div>
        <div className="capture-list" role="group" aria-label="Add a record">
          {(["Task", "Expense", "Note", "Journal"] as const).map((k) => {
            const Icon = captureIcons[k];
            return (
              <button key={k} onClick={() => capture(k)}>
                <Icon aria-hidden="true" />
                {k}
              </button>
            );
          })}
        </div>
      </div>
      <div className="today-grid">
        <div className="today-side">
          <RecoverySummary />
          <Shortcuts hidden={hidden} />
        </div>
        <div className="daily">
          {loading ? (
            <p role="status">Loading today’s records…</p>
          ) : failed ? (
            <p role="alert">
              Could not read local records. Check this browser’s storage.
            </p>
          ) : (
            order
              .filter(
                (i) =>
                  !hidden.includes(
                    [
                      "calendar",
                      "finance",
                      "vault",
                      "projects",
                      "finance",
                      "-",
                    ][i],
                  ),
              )
              .map((i) => {
                const Icon = widgetIcons[i];
                return (
                  <section key={i} className={i === 0 ? "next-up" : ""}>
                    <h2>
                      <Icon aria-hidden="true" />
                      {i === 0 ? "Next up" : widgets[i]}
                    </h2>
                    {cards[i]}
                  </section>
                );
              })
          )}
        </div>
      </div>
      <p className="daily-foot">
        <Link to="/app/work/journal">Review today in Journal →</Link>
        <br />
        Local records · {zone} ·{" "}
        {updated
          ? "Last change " +
            new Date(updated).toLocaleString("en-GB", { timeZone: zone })
          : failed
            ? "Unavailable"
            : loading
              ? "Checking…"
              : "No activity yet"}
      </p>
    </>
  );
}
