import { useSyncExternalStore } from "react";
const listeners = new Set<() => void>();
export function pref(key: string, fallback = "") {
  return localStorage.getItem("will." + key) ?? fallback;
}
export function set(key: string, value: string) {
  localStorage.setItem("will." + key, value);
  listeners.forEach((fn) => fn());
}
export function usePref(key: string, fallback = "") {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => pref(key, fallback),
  );
}
export function day(
  date = new Date(),
  zone = pref("zone", "Asia/Kuala_Lumpur"),
) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
