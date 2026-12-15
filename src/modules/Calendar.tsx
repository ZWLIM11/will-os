import { createContext, useContext, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { usePref, day } from "../app/prefs";
import type { EventItem, googleClient } from "./calendarEvents";
export { scope, googleClient, type Consent } from "./calendarEvents";

type Feed = {
  events: EventItem[];
  selected: string[];
  at: number;
  mock: boolean;
};
const CalendarContext = createContext<{
  feed?: Feed;
  set: (next?: Feed) => void;
} | null>(null);
export function CalendarSession({ children }: { children: ReactNode }) {
  const [feed, set] = useState<Feed>();
  return (
    <CalendarContext.Provider value={{ feed, set }}>
      {children}
    </CalendarContext.Provider>
  );
}
function when(event: EventItem, zone: string) {
  return event.start.date
    ? event.start.date + " · All day"
    : new Date(event.start.dateTime!).toLocaleString("en-GB", {
        timeZone: zone,
      });
}
function checked(feed: Feed, zone: string) {
  return (
    (feed.mock ? "Simulation updated" : "Last successful refresh") +
    " · " +
    new Date(feed.at).toLocaleString("en-GB", { timeZone: zone })
  );
}
export function CalendarOverview() {
  const feed = useContext(CalendarContext)?.feed;
  const zone = usePref("zone", "Asia/Kuala_Lumpur"),
    masked = usePref("privacy", "true") === "true";
  if (!feed?.selected.length) return null;
  return (
    <section aria-label="Selected calendar events">
      <h3>
        {feed.mock ? "Calendar simulation" : "Google Calendar"} · read only
      </h3>
      <small>{checked(feed, zone)}</small>
      {feed.events
        .filter((e) => feed.selected.includes(e.id))
        .map((e) => (
          <p key={e.id}>
            {when(e, zone)} · {masked ? "Private event" : e.summary || "Busy"}
          </p>
        ))}
      <Link to="/app/life/calendar">Manage calendar events</Link>
    </section>
  );
}
export default function Calendar({
  client,
}: {
  client?: ReturnType<typeof googleClient>;
}) {
  const state = useContext(CalendarContext)!;
  const feed = state.feed;
  const [status, update] = useState("Disconnected"),
    [busy, wait] = useState(false);
  const zone = usePref("zone", "Asia/Kuala_Lumpur");
  async function refresh() {
    if (
      !confirm(
        client
          ? "Allow read-only access to upcoming events on your primary Google calendar?"
          : "Show sample events in this tab? Nothing is sent to Google.",
      )
    ) {
      if (!feed) update("Permission denied");
      return;
    }
    wait(true);
    state.set();
    update("Requesting access");
    try {
      const events: EventItem[] = client
        ? await client.list()
        : [
            {
              id: "sample",
              summary: "Sample planning session",
              start: { date: day() },
            },
            {
              id: "sample-timed",
              summary: "Sample check-in",
              start: { dateTime: new Date(Date.now() + 3600000).toISOString() },
            },
          ];
      state.set({ events, selected: [], at: Date.now(), mock: !client });
    } catch {
      update("Denied or unavailable");
    } finally {
      wait(false);
    }
  }
  async function revoke() {
    wait(true);
    state.set();
    try {
      await client?.revoke();
      update(client ? "Disconnected" : "Revoked");
    } catch {
      update("Local copy cleared. Check permissions in your Google account.");
    } finally {
      wait(false);
    }
  }
  return (
    <details>
      <summary>
        Google Calendar ·{" "}
        {feed ? (feed.mock ? "Simulation" : "Read only") : status}
      </summary>
      <p>
        {client
          ? "Read up to 25 upcoming primary calendar events. Only IDs, titles and start times are requested. Revoke access before leaving."
          : "Simulation only. OAuth is not configured. No requests to Google."}
      </p>
      <p>
        Only selected events appear in Overview. Refresh clears selections. This
        tab keeps events in memory until reload or revocation. They stay out of
        reports, backups and Codex.
      </p>
      <div className="row">
        <button disabled={busy} onClick={refresh}>
          {feed
            ? "Refresh events"
            : client
              ? "Connect Google Calendar"
              : "Simulate consent"}
        </button>
        <button disabled={busy || (!client && !feed)} onClick={revoke}>
          {client ? "Revoke calendar" : "Revoke simulation"}
        </button>
      </div>
      {feed && (
        <>
          <p role="status">
            {checked(feed, zone)} · {feed.selected.length} selected
          </p>
          {!feed.events.length && <p>No upcoming events returned.</p>}
          {feed.events.map((e) => (
            <label key={e.id} className="row">
              <input
                type="checkbox"
                checked={feed.selected.includes(e.id)}
                onChange={(ev) =>
                  state.set({
                    ...feed,
                    selected: ev.target.checked
                      ? [...feed.selected, e.id]
                      : feed.selected.filter((id) => id !== e.id),
                  })
                }
              />{" "}
              {when(e, zone)} · {e.summary || "Busy"}
            </label>
          ))}
          {feed.selected.length > 0 && (
            <Link to="/app">View selected events in Overview</Link>
          )}
        </>
      )}
    </details>
  );
}
