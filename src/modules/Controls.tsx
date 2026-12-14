import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Bell, Star } from "lucide-react";
import { apps, type Entry } from "../app/registry";
import { pref, day, set, usePref } from "../app/prefs";
import { useRows } from "../database/store";
import { Choice, Toggle } from "../components/UI";
function list(key: string) {
  return pref(key).split(",").filter(Boolean);
}
function toggle(key: string, value: string) {
  const items = list(key);
  set(
    key,
    (items.includes(value)
      ? items.filter((item) => item !== value)
      : [value, ...items]
    )
      .slice(0, 100)
      .join(","),
  );
}
export function Shortcuts({ hidden }: { hidden: string[] }) {
  const profile = usePref("profile", "Personal"),
    recent = usePref("recent." + profile),
    pinned = usePref("pinned." + profile);
  function links(ids: string) {
    return ids.split(",").flatMap((id) => {
      const app = apps.find((a) => a.id === id);
      return !app || hidden.includes(id) || hidden.includes(app.group || "-")
        ? []
        : [
            <Link className="chip" key={id} to={app.route}>
              <app.icon />
              {app.label}
            </Link>,
          ];
    });
  }
  return (
    <section>
      <div className="between">
        <h2>Favorites</h2>
        <small>{profile}</small>
      </div>
      <div className="row">
        {links(pinned).length
          ? links(pinned)
          : "Select the star in any app to pin it here."}
      </div>
      {recent && (
        <>
          <div className="between">
            <h3>Recent apps</h3>
            <button onClick={() => set("recent." + profile, "")}>
              Clear history
            </button>
          </div>
          <div className="row">{links(recent)}</div>
        </>
      )}
    </section>
  );
}
export function Pin({ app }: { app?: Entry }) {
  const profile = usePref("profile", "Personal"),
    key = "pinned." + profile,
    selected = usePref(key)
      .split(",")
      .includes(app?.id || "-");
  useEffect(() => {
    if (!app || app.id === "home") return;
    const k = "recent." + profile;
    set(
      k,
      [app.id, ...list(k).filter((id) => id !== app.id)].slice(0, 6).join(","),
    );
  }, [app, profile]);
  return app && app.id !== "home" ? (
    <button
      aria-label={selected ? "Unpin app" : "Pin app"}
      aria-pressed={selected}
      onClick={() => toggle(key, app.id)}
    >
      <Star fill={selected ? "currentColor" : "none"} />
    </button>
  ) : null;
}
export function Alerts() {
  const [visible, mount] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    rows = useRows(["agenda", "finance", "inventory", "codexTask"]);
  const masked = usePref("privacy", "true") === "true",
    read = usePref("read").split(","),
    dismissed = usePref("dismiss").split(","),
    backup = usePref("fullBackup");
  const tasks = usePref("taskAlerts", "true") === "true",
    renewals = usePref("billAlerts", "true") === "true",
    storage = usePref("backupAlerts", "true") === "true",
    codex = usePref("codexAlerts", "true") === "true";
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  const zone = usePref("zone", "Asia/Kuala_Lumpur");
  const today = day(new Date(now), zone);
  const horizon = Number(usePref("reminderDays", "7"));
  const until = new Date(
    Date.parse(today) +
      ([1, 3, 7, 14, 30].includes(horizon) ? horizon : 7) * 86400000,
  )
    .toISOString()
    .slice(0, 10);
  const snoozed = usePref("snoozed")
    .split(",")
    .filter((k) => k.startsWith(today + "/"));
  const warranties =
    usePref("warrantyAlerts", renewals ? "true" : "false") === "true";
  const backupDays = Number(usePref("backupDays", "30"));
  const interval = [7, 14, 30, 60].includes(backupDays) ? backupDays : 30;
  const alerts = [...rows]
    .sort((a, b) =>
      (a.v.warranty || a.v.date).localeCompare(b.v.warranty || b.v.date),
    )
    .flatMap(({ kind, id, v, updated }) => {
      const key = id + updated;
      if (
        kind === "codexTask" &&
        codex &&
        ["Awaiting approval", "Blocked", "Failed", "Interrupted"].includes(
          v.status,
        )
      )
        return [
          {
            key,
            title: "Manual Codex update · " + v.status,
            route: "/app/lab/codex",
          },
        ];
      const due = kind === "inventory" ? v.warranty : v.date;
      if (!due || due > until) return [];
      const type =
        kind === "agenda" && tasks && v.status !== "Done"
          ? v.type || "Task"
          : kind === "finance" && renewals && v.type === "Subscription"
            ? "Renewal"
            : kind === "inventory" && warranties
              ? "Warranty"
              : "";
      if (!type) return [];
      return [
        {
          key,
          title:
            (due < today
              ? "Overdue · "
              : due === today
                ? "Today · "
                : "Upcoming · ") +
            type +
            " · " +
            due +
            (masked ? "" : " · " + v.title),
          route:
            (kind === "agenda"
              ? "/app/life/calendar"
              : kind === "finance"
                ? "/app/life/finance"
                : "/app/life/inventory") +
            "#" +
            id,
        },
      ];
    });
  if (
    storage &&
    (!backup ||
      !Number.isFinite(Date.parse(backup)) ||
      Date.parse(backup) > now ||
      now - Date.parse(backup) >= interval * 86400000)
  )
    alerts.push({
      key: "backup" + backup,
      title: backup
        ? "Check your complete backup · " + interval + "-day reminder"
        : "No complete encrypted export recorded",
      route: "/app/settings",
    });
  if (!navigator.onLine)
    alerts.push({
      key: "offline" + day(),
      title: "Network unavailable. External tools are offline.",
      route: "/app/settings",
    });
  const pending = alerts.filter((a) => !dismissed.includes(a.key)),
    active = pending.filter((a) => !snoozed.includes(today + "/" + a.key)),
    count = active.filter((a) => !read.includes(a.key)).length;
  return (
    <>
      <button
        title="Notifications"
        aria-label={"Notifications · " + count + " unread"}
        onClick={() => {
          mount(true);
          requestAnimationFrame(() => dialog.current?.showModal());
        }}
      >
        <Bell />
        {count || ""}
      </button>
      <dialog
        aria-label="Notifications"
        ref={dialog}
        onClose={() => mount(false)}
      >
        {visible && (
          <>
            <div className="between">
              <h2>Notifications</h2>
              <button onClick={() => dialog.current?.close()}>Close</button>
            </div>
            <p>
              Overdue and upcoming through {until}. Reminders appear only while
              WILL OS is open.
            </p>
            {pending.length > active.length && (
              <button onClick={() => set("snoozed", "")}>
                Show snoozed ({pending.length - active.length})
              </button>
            )}
            {!pending.length && <p>All caught up.</p>}
            {active.map((a) => (
              <article key={a.key}>
                <Link
                  to={a.route}
                  onClick={() => {
                    if (!read.includes(a.key)) toggle("read", a.key);
                    dialog.current?.close();
                  }}
                >
                  {a.title}
                </Link>
                <div className="row">
                  <button onClick={() => toggle("read", a.key)}>
                    {read.includes(a.key) ? "Mark unread" : "Mark read"}
                  </button>
                  <button
                    onClick={() =>
                      set(
                        "snoozed",
                        [today + "/" + a.key, ...snoozed]
                          .slice(0, 100)
                          .join(","),
                      )
                    }
                  >
                    Snooze until tomorrow
                  </button>
                  <button onClick={() => toggle("dismiss", a.key)}>
                    Dismiss
                  </button>
                </div>
              </article>
            ))}
            <details>
              <summary>Notification preferences</summary>
              <Choice
                label="Look ahead (days)"
                name="reminderDays"
                options={["7", "1", "3", "14", "30"]}
              />
              <Choice
                label="Remind me to back up every (days)"
                name="backupDays"
                options={["30", "7", "14", "60"]}
              />
              <label className="row">
                <input
                  type="checkbox"
                  checked={renewals}
                  onChange={(e) => {
                    set("warrantyAlerts", String(warranties));
                    set("billAlerts", String(e.target.checked));
                  }}
                />
                Renewals
              </label>
              <label className="row">
                <input
                  type="checkbox"
                  checked={warranties}
                  onChange={(e) =>
                    set("warrantyAlerts", String(e.target.checked))
                  }
                />
                Warranty deadlines
              </label>
              {[
                ["taskAlerts", "Tasks and deadlines"],

                ["backupAlerts", "Backup warnings"],
                ["codexAlerts", "Manual Codex status"],
              ].map(([key, label]) => (
                <Toggle key={key} name={key} label={label} initial />
              ))}
              <button onClick={() => set("dismiss", "")}>
                Restore dismissed
              </button>
            </details>
          </>
        )}
      </dialog>
    </>
  );
}
