import type { Row } from "../database/store";
export function completionDate(r: Row) {
  return r.kind === "agenda" && r.v.status === "Done"
    ? r.v.completedOn || r.v.date
    : r.v.date;
}
export function completed(rows: Row[], from = "", to = "9999-12-31") {
  return rows.filter(
    (r) =>
      r.kind === "agenda" &&
      r.v.status === "Done" &&
      completionDate(r) >= from &&
      completionDate(r) <= to,
  );
}
export function sourcesFor(rows: Row[], date: string) {
  return rows.filter(
    (r) =>
      completionDate(r) === date &&
      (r.kind === "learning" ||
        r.kind === "note" ||
        (r.kind === "agenda" && r.v.status === "Done")),
  );
}
export function linkedIds(entry: Row) {
  return entry.kind === "journal" && entry.v.sourceIds
    ? entry.v.sourceIds.split(",")
    : [];
}
export function sourceText(item: Row) {
  return (
    item.v.title +
    (item.kind === "learning" ? " · " + item.v.minutes + " min" : "")
  );
}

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
