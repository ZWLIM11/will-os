import { useState } from "react";
import { usePref, day } from "../app/prefs";
export const scope = "https://www.googleapis.com/auth/calendar.events.readonly";
type EventItem = {
  id: string;
  summary?: string;
  start: { date?: string; dateTime?: string };
};
export interface Consent {
  authorize: (scope: string) => Promise<string>;
  revoke: (token: string) => Promise<void>;
}
export function googleClient(consent: Consent, request = fetch) {
  let token = "";
  return {
    async list() {
      token = await consent.authorize(scope);
      if (!token) throw Error("Denied");
      const url = new URL(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      );
      url.search = new URLSearchParams({
        timeMin: new Date().toISOString(),
        maxResults: "25",
        singleEvents: "true",
        orderBy: "startTime",
        fields: "items(id,summary,start)",
      }).toString();
      const res = await request(url, {
        headers: { Authorization: "Bearer " + token },
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw Error("Unavailable");
      return (await res.json()).items as EventItem[];
    },
    async revoke() {
      if (token) await consent.revoke(token);
      token = "";
    },
  };
}
export default function Calendar() {
  const [events, show] = useState<EventItem[]>(),
    [status, update] = useState("Disconnected"),
    zone = usePref("zone", "Asia/Kuala_Lumpur");
  return (
    <details>
      <summary>Google Calendar · {status}</summary>
      <p>
        OAuth not configured. Simulate read-only access to synthetic events in
        this view. No requests to Google.
      </p>
      <div className="row">
        <button
          onClick={() => {
            if (
              confirm(
                "Allow the local calendar simulation to display read-only sample events?",
              )
            ) {
              show([
                {
                  id: "sample",
                  summary: "Sample planning session",
                  start: { date: day() },
                },
              ]);
              update("Mock connected");
            } else {
              show(undefined);
              update("Permission denied");
            }
          }}
        >
          Simulate consent
        </button>
        <button
          disabled={!events}
          onClick={() => {
            show(undefined);
            update("Revoked");
          }}
        >
          Revoke simulation
        </button>
      </div>
      {events?.map((e) => (
        <p key={e.id}>
          {e.start.date ??
            new Date(e.start.dateTime!).toLocaleString("en-GB", {
              timeZone: zone,
            })}{" "}
          · {e.summary}
        </p>
      ))}
    </details>
  );
}
