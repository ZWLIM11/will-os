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
            {sessions.length} sessions ·{" "}
            {sessions.reduce((m, r) => m + Number(r.v.duration || 0), 0)}{" "}
            minutes · Heaviest lift {max} kg
            {sessions
              .slice(0, 20)
              .reverse()
              .map(({ v, id }) => (
                <p key={id}>
                  {v.date} · {v.title}{" "}
                  <progress
                    aria-label="Weight"
                    max={max || 1}
                    value={Number(v.weight || 0)}
                  />{" "}
                  {v.weight || 0} kg · {v.duration || 0} min{" "}
                  <progress
                    aria-label="Duration trend"
                    max={Math.max(
                      1,
                      ...sessions.map((r) => Number(r.v.duration || 0)),
                    )}
                    value={Number(v.duration || 0)}
                  />
                </p>
              ))}
          </section>
        );
      }}
    />
  );
}
