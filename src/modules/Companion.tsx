import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Choice, Toggle } from "../components/UI";
import { day, usePref, pref } from "../app/prefs";
import { save, type Kind, type Row } from "../database/store";
import { apps } from "../app/registry";
export function interval(date: string, period: string) {
  const d = new Date(date + "T00:00Z");
  if (period === "Week")
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const a = d.toISOString().slice(0, 10);
  return period === "Wrapped"
    ? [date.slice(0, 4) + "-01-01", date.slice(0, 4) + "-12-31"]
    : [
        a,
        new Date(+d + (period === "Week" ? 6 : 0) * 86400000)
          .toISOString()
          .slice(0, 10),
      ];
}
export function summary(rows: Row[], start: string, end: string) {
  const relevant = rows.filter((r) => r.v.date >= start && r.v.date <= end);
  return Object.entries({
    Completed: relevant.filter(
      (r) => r.kind === "agenda" && r.v.status === "Done",
    ).length,
    Training: relevant.filter(
      (r) => r.kind === "fitness" && ["Gym", "Badminton"].includes(r.v.type),
    ).length,
    Milestones: relevant.filter(
      (r) => r.kind === "memory" && r.v.type === "Achievement",
    ).length,
    Notes: relevant.filter((r) => r.kind === "note").length,
  })
    .map(([k, v]) => k + " " + v)
    .join(" · ");
}
const permissions: Kind[] = ["agenda", "fitness", "memory", "note"];
export function intent(text: string) {
  const task =
    /^(?:please )?(?:add (?:a )?task|remind me to)\s+(.{1,160})$/i.exec(
      text.trim(),
    );
  if (task) return { type: "task", value: task[1] };
  const open = /^(?:open|go to) (.+)$/i.exec(text.trim());
  if (open) return { type: "open", value: open[1].toLowerCase() };
  return { type: "unknown", value: "" };
}
function Avatar() {
  const theme = usePref("suit", "Ivory"),
    mask = usePref("visor", "Silver");
  const suit = theme === "Ivory" ? "#e5e5df" : "#4e5664";
  return (
    <svg
      viewBox="0 0 220 205"
      style={{ width: 210, height: 205, display: "block", margin: "auto" }}
      role="img"
      aria-label="Mechanical gentleman"
    >
      <circle cx="110" cy="103" r="97" fill="#191b20" stroke="#939496" />
      <circle cx="110" cy="103" r="81" fill="none" stroke="#555962" />
      <path
        fill={suit}
        d="M43 172L52 140L86 117H134L168 140L177 172Q110 224 43 172"
      />
      <path fill="#111217" d="M82 114L109 200L138 114Z" />
      <path
        fill="#999da5"
        d="M83 119L65 141L78 146L72 155L109 199ZM137 119L155 141L142 146L148 155L111 199Z"
      />
      <path fill="#deded5" d="M94 135L126 150V135L94 150Z" />
      <path
        fill={suit}
        stroke="#05080a"
        d="M71 65L85 38H135L149 65L140 105L119 125H101L80 105Z"
      />
      <path fill="#11141b" d="M73 68L110 75L147 68L138 95L110 104L82 95Z" />
      <path
        fill="none"
        stroke={mask === "Silver" ? "#fff" : "#9ee7ed"}
        strokeWidth="4"
        d="M85 82L105 87M135 82L115 87"
      />
      <path
        d="M65 56L79 52L85 22L135 22L141 52L155 56Z"
        fill="#25282f"
        stroke="#aaa"
      />
    </svg>
  );
}
function Active() {
  const [cmd, edit] = useState(""),
    [msg, reply] = useState(""),
    [period, choose] = useState("Day"),
    [anchor, pick] = useState(day());
  const nav = useNavigate();
  const agenda = usePref("readagenda"),
    fitness = usePref("readfitness"),
    memory = usePref("readmemory"),
    note = usePref("readnote");
  const flags = [agenda, fitness, memory, note];
  const allowed = permissions.filter((_, i) => flags[i] === "true");
  const rows = usePermitted(allowed);
  const [start, end] = interval(anchor || day(), period);
  async function execute() {
    const action = intent(cmd);
    if (action.type === "task" && pref("allowCreate") === "true") {
      if (!confirm("Add this task for today? " + action.value))
        return reply("Cancelled");
      try {
        await save("agenda", {
          title: action.value,
          type: "Task",
          date: day(),
          status: "Open",
          priority: "Normal",
          notes: "",
          time: "",
        });
        reply("Task saved");
        edit("");
      } catch {
        reply("Save failed");
      }
      return;
    }
    if (action.type === "open" && pref("allowOpen") === "true") {
      const a = apps.find(
        (a) => a.label.toLowerCase() === action.value || a.id === action.value,
      );
      if (a && !pref("hidden").split(",").includes(a.id)) {
        nav(a.route);
        return;
      }
    }
    reply("Command not allowed or unrecognized. Nothing changed.");
  }
  const personality = usePref("tone", "Formal");
  return (
    <>
      <section className="split">
        <Avatar />
        <div>
          <h2>
            {personality === "Formal"
              ? "At your service."
              : "Ready when you are."}
          </h2>
          <p>
            Try “open vault” or “remind me to stretch”. Only enabled actions
            run.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void execute();
            }}
          >
            <label>
              Local command
              <input value={cmd} onChange={(e) => edit(e.target.value)} />
            </label>
            <button>Run command</button>
          </form>
          <p role="status">{msg}</p>
        </div>
      </section>
      <section>
        <h2>Appearance & permissions</h2>
        <div className="grid">
          <Choice name="suit" label="Suit" options={["Ivory", "Graphite"]} />
          <Choice name="visor" label="Visor" options={["Silver", "Glacier"]} />
          <Choice
            name="tone"
            label="Personality"
            options={["Formal", "Friendly"]}
          />
        </div>
        <div className="grid">
          <Toggle name="allowOpen" label="Open visible apps" />
          <Toggle name="allowCreate" label="Create tasks with confirmation" />
          {permissions.map((k) => (
            <Toggle key={k} name={"read" + k} label={"Read " + k} />
          ))}
        </div>
      </section>
      <section>
        <h2>{period === "Wrapped" ? "Annual Wrapped" : "Local briefing"}</h2>
        <div className="grid">
          <label>
            Period
            <select value={period} onChange={(e) => choose(e.target.value)}>
              {["Day", "Week", "Wrapped"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Reference date
            <input
              type="date"
              value={anchor}
              onChange={(e) => pick(e.target.value)}
            />
          </label>
        </div>
        <p>
          {start} to {end} · {allowed.join(", ") || "No read permission"}
        </p>
        {allowed.length > 0 && (
          <>
            <h3>{summary(rows, start, end)}</h3>
            <p>
              Partial coverage. Only enabled local records count. Zero may mean
              no permission. Tasks count by due date.
            </p>
            {rows
              .filter(
                (r) =>
                  r.kind === "agenda" &&
                  r.v.status !== "Done" &&
                  r.v.date <= end,
              )
              .map((r) => (
                <Link key={r.id} to="/app/life/calendar">
                  Due {r.v.date} · {r.v.title}
                </Link>
              ))}
          </>
        )}
      </section>
    </>
  );
}
import { usePermitted } from "../database/scope";
export default function Companion() {
  const enabled = usePref("companion") === "true";
  return (
    <>
      <section>
        <Toggle name="companion" label="Enable Companion" />
      </section>
      {enabled && <Active />}
    </>
  );
}
