import { Records, date, title, tags, notes } from "../components/Records";
export default function Planner() {
  return (
    <>
      <Records
        kind="trip"
        caption="Trip"
        fields={[
          title,
          date,
          ["destination", "Destination"],
          ["itinerary", "Itinerary", "area"],
          ["cost", "Planned cost (MYR)", "number"],
          notes,
        ]}
      />
      <Records
        kind="wardrobe"
        caption="Outfit"
        fields={[
          title,
          date,
          tags,
          ["items", "Garments", "area"],
          ["occasion", "Occasion"],
          notes,
        ]}
      />
      <Records
        kind="decision"
        caption="Option"
        fields={[
          title,
          date,
          ["group", "Decision"],
          ["benefit", "Benefit score", "number", true],
          ["effort", "Effort score", "number", true],
          notes,
        ]}
        summary={(rows) => (
          <section>
            <h2>Benefit less effort</h2>
            {[...rows]
              .sort(
                (a, b) =>
                  Number(b.v.benefit) -
                  Number(b.v.effort) -
                  Number(a.v.benefit) +
                  Number(a.v.effort),
              )
              .map(({ v, id }) => (
                <p key={id}>
                  {v.group} · {v.title} · {Number(v.benefit) - Number(v.effort)}
                </p>
              ))}
          </section>
        )}
      />
    </>
  );
}
