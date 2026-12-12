import { Records, title, date, notes } from "../components/Records";
import { save, useRows } from "../database/store";
import { day, usePref } from "../app/prefs";
import { Link } from "react-router-dom";
import { cash, rm } from "./Finance";
export function Quick() {
  return (
    <Records kind="quick" caption="Quick note" fields={[title, date, notes]} />
  );
}
export function Brief() {
  const today = day(),
    tasks = useRows("agenda")
      .filter((r) => r.v.status !== "Done")
      .reverse(),
    finance = useRows("finance"),
    quick = useRows("quick");
  const t = cash(finance.filter((r) => r.v.date.startsWith(today.slice(0, 7))));
  const privateMode = usePref("privacy", "true") === "true";
  return (
    <section className="grid">
      <div>
        <small>Next up</small>
        <Link to="/app/life/calendar">
          {tasks[0]
            ? tasks[0].v.date + " · " + tasks[0].v.title
            : "Plan your day"}
        </Link>
      </div>
      <div>
        <small>Quick note</small>
        <Link to="/app/life/calendar#quick">
          {quick[0]?.v.title || "Capture a thought"}
        </Link>
      </div>
      <div>
        <small>Monthly balance</small>
        <Link to="/app/life/finance">
          {privateMode ? "Hidden · View finance" : rm(t.income - t.expenses)}
        </Link>
      </div>
    </section>
  );
}
import Calendar from "./Calendar";
export default function Agenda() {
  const today = day(),
    rows = useRows("agenda"),
    end = new Date(Date.parse(today) + 6 * 86400000).toISOString().slice(0, 10);
  return (
    <>
      <section>
        <Calendar />
        <h2>Today & next six days</h2>
        <p>In-app reminders only · {today}. Local dates.</p>
        {rows
          .filter((r) => r.v.status !== "Done" && r.v.date <= end)
          .reverse()
          .map(({ v, id }) => (
            <p key={id}>
              {v.date < today ? "Overdue · " : ""}
              {v.date} {v.time} · {v.title}
            </p>
          ))}
        <p>
          {
            rows.filter(
              (r) =>
                r.v.status === "Done" && r.v.date.startsWith(today.slice(0, 7)),
            ).length
          }{" "}
          completed by due month
        </p>
      </section>
      <Records
        kind="agenda"
        caption="Task"
        fields={[
          title,
          date,
          ["type", "Type", ["Task", "Goal", "Event", "Deadline"]],
          ["time", "Time", "time"],
          ["priority", "Priority", ["Normal", "High", "Low"]],
          ["status", "Status", ["Open", "Done"]],
          notes,
        ]}
      >
        {(r) => (
          <>
            <p>
              {r.v.time} · {r.v.priority} · {r.v.notes}
            </p>
            <button
              onClick={() =>
                void save(
                  "agenda",
                  { ...r.v, status: r.v.status === "Done" ? "Open" : "Done" },
                  r.id,
                )
              }
            >
              {r.v.status === "Done" ? "Reopen" : "Complete"}
            </button>
          </>
        )}
      </Records>
      <div id="quick">
        <Quick />
      </div>
    </>
  );
}
