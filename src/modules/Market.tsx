import { Records, date, notes } from "../components/Records";
export default function Market() {
  return (
    <>
      <p>
        Enter sample prices manually. This watchlist provides no live quotes or
        recommendations.
      </p>
      <Records
        kind="market"
        caption="Observation"
        fields={[
          ["title", "Series including unit and currency", "text", true],
          date,
          ["price", "Value", "number", true],
          ["source", "Permitted source", "text", true],
          notes,
        ]}
        summary={(rows) => (
          <section>
            <h2>Change since previous entry</h2>
            {[...new Set(rows.map((r) => r.v.title))].map((name) => {
              const [now, prior] = rows.filter((r) => r.v.title === name);
              return (
                <p key={name}>
                  {name} · {now.v.price} ·{" "}
                  {prior
                    ? (Number(now.v.price) - Number(prior.v.price)).toFixed(2)
                    : "No comparison"}
                </p>
              );
            })}
          </section>
        )}
      />
    </>
  );
}
