import { useSyncExternalStore } from "react";
const listeners = new Set<() => void>();
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key.startsWith("will."))
      listeners.forEach((fn) => fn());
  });
export function pref(key: string, fallback = "") {
  try {
    return localStorage.getItem("will." + key) ?? fallback;
  } catch {
    if (["fullEvidence", "matchedFull", "fullBackup"].includes(key))
      return "unavailable";
    return fallback;
  }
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

export function useLayout() {
  const profile = usePref("profile", "Personal"),
    key = "widgets" + profile;
  const defaults =
    profile === "Developer"
      ? "codex,developer,projects,ai,vault"
      : profile === "Professional"
        ? "data-studio,journal,career,vault"
        : "finance,calendar,vault,projects";
  const ids = usePref(key, defaults).split(",").filter(Boolean);
  const hiddenKey = profile === "Personal" ? "hidden" : "hidden." + profile;
  const hidden = usePref(hiddenKey).split(",");
  return {
    ids,
    hidden,
    hiddenKey,
    profile,
    save: (v: string[]) => set(key, v.join(",")),
    reset: () => set(key, defaults),
  };
}
