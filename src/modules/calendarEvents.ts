import { z } from "zod";
export const scope =
  "https://www.googleapis.com/auth/calendar.events.owned.readonly";
const start = z.union([
  z.object({ date: z.iso.date(), dateTime: z.never().optional() }),
  z.object({
    dateTime: z.iso.datetime({ offset: true }),
    date: z.never().optional(),
  }),
]);
const item = z.object({
  id: z.string().min(1).max(1024),
  summary: z.string().max(4096).optional(),
  start,
});
export type EventItem = z.infer<typeof item>;
const page = z.object({
  items: z.array(item).max(25).default([]),
  nextPageToken: z.string().min(1).max(8192).optional(),
});
export interface Consent {
  authorize: (scope: string) => Promise<string>;
  revoke: (token: string) => Promise<void>;
}
// Unwired until the owner approves an integration host. Only use injected transports.
export function googleClient(consent: Consent, request: typeof fetch = fetch) {
  let token = "",
    generation = 0;
  return {
    async list() {
      const attempt = ++generation;
      const grant = await consent.authorize(scope);
      if (!grant) throw Error("Denied");
      if (generation !== attempt) throw Error("Cancelled");
      token = grant;
      const url = new URL(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      );
      url.search = new URLSearchParams({
        timeMin: new Date().toISOString(),
        maxResults: "25",
        singleEvents: "true",
        showDeleted: "false",
        orderBy: "startTime",
        fields: "nextPageToken,items(id,summary,start(date,dateTime))",
      }).toString();
      const events = new Map<string, EventItem>();
      const timeout = AbortSignal.timeout(10000);
      for (let i = 0; i < 3; i++) {
        const res = await request(url.toString(), {
          headers: { Authorization: "Bearer " + grant },
          credentials: "omit",
          redirect: "error",
          cache: "no-store",
          referrerPolicy: "no-referrer",
          signal: timeout,
        });
        if (!res.ok) throw Error("Unavailable");
        const result = page.parse(await res.json());
        if (generation !== attempt) throw Error("Cancelled");
        for (const event of result.items) events.set(event.id, event);
        if (events.size >= 25 || !result.nextPageToken) break;
        url.searchParams.set("pageToken", result.nextPageToken);
      }
      return Array.from(events.values()).slice(0, 25);
    },
    async revoke() {
      generation++;
      const old = token;
      token = "";
      if (old) await consent.revoke(old);
    },
  };
}
