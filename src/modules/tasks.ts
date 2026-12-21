export function nextDueMessage(date: string, zh: boolean) {
  return (zh ? "已完成 · 下次到期 " : "Completed · Next due ") + date;
}

export function nextDue(date: string, repeat: string) {
  const d = new Date(date + "T00:00:00Z");
  if (repeat === "Monthly" || repeat === "Yearly") {
    const start = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + (repeat === "Monthly" ? 1 : 12));
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
    d.setUTCDate(Math.min(start, last.getUTCDate()));
  } else if (repeat === "Daily" || repeat === "Weekly") {
    d.setUTCDate(d.getUTCDate() + (repeat === "Daily" ? 1 : 7));
  } else throw Error("Unknown recurrence");
  return d.toISOString().slice(0, 10);
}
