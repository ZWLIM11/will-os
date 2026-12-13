import { Records, title, date, notes } from "../components/Records";
import { save, useRows, complete } from "../database/store";
import { day } from "../app/prefs";

export function Quick() {
  return (
    <Records kind="quick" caption="Quick note" fields={[title, date, notes]} />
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
        <p>
          Use Complete to generate the next occurrence. Monthly dates clamp to
          the last day of shorter months.
        </p>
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
          [
            "repeat",
            "Repeat",
            ["None", "Daily", "Weekly", "Monthly", "Yearly"],
          ],
          ["status", "Status", ["Open", "Done"]],
          notes,
        ]}
      >
        {(r) => (
          <>
            <p>
              {r.v.time} · {r.v.repeat} · {r.v.priority} · {r.v.notes}
            </p>
            <button
              onClick={() =>
                void (
                  r.v.status === "Done"
                    ? save("agenda", { ...r.v, status: "Open" }, r.id)
                    : complete(r)
                ).catch(() => alert("Task changed. Review and try again."))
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
