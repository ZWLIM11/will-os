import { Records, title, date, notes } from "../components/Records";
export default function Fitness() {
  return (
    <Records
      kind="fitness"
      caption="Session"
      fields={[
        title,
        date,
        ["type", "Activity", ["Gym", "Badminton", "Goal", "Achievement"]],
        ["duration", "Minutes", "number"],
        ["sets", "Sets", "number"],
        ["reps", "Repetitions", "number"],
        ["weight", "Weight in kg", "number"],
        notes,
      ]}
      summary={(rows) => {
        const sessions = rows.filter((r) =>
            ["Gym", "Badminton"].includes(r.v.type),
          ),
          max = Math.max(0, ...sessions.map((r) => Number(r.v.weight || 0)));
        return (
          <section>
            <p>
              {sessions.length} {sessions.length === 1 ? "session" : "sessions"}{" "}
              · {sessions.reduce((m, r) => m + Number(r.v.duration || 0), 0)}{" "}
              min
              {max > 0 ? ` · Heaviest lift ${max} kg` : ""}
            </p>
            {sessions
              .slice(0, 20)
              .reverse()
              .map(({ v, id }) => (
                <p key={id}>
                  {v.date} · {v.title}{" "}
                  {v.weight && (
                    <>
                      <progress
                        aria-label="Weight"
                        max={max || 1}
                        value={Number(v.weight || 0)}
                      />{" "}
                      {v.weight} kg ·{" "}
                    </>
                  )}
                  {v.duration ? `${v.duration} min` : "Duration not recorded"}{" "}
                  {v.duration && (
                    <progress
                      aria-label="Duration trend"
                      max={Math.max(
                        1,
                        ...sessions.map((r) => Number(r.v.duration || 0)),
                      )}
                      value={Number(v.duration || 0)}
                    />
                  )}
                </p>
              ))}
          </section>
        );
      }}
    />
  );
}
