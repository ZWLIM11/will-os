import { useState, useEffect } from "react";
import { WidgetSettings } from "./Daily";
import { privateBuild } from "../app/Session";
import { apps } from "../app/registry";
import { usePref, set } from "../app/prefs";
import { Toggle, Choice } from "../components/UI";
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
function Offline() {
  const [label, show] = useState("Disabled");
  useEffect(() => {
    navigator.serviceWorker?.getRegistration().then((r) => {
      if (r?.active) show("Enabled");
    });
  }, []);
  return (
    <section>
      <h2>Offline demo · {label}</h2>
      <p>
        Optional on this device. Stores app code and icons only. Local records
        remain in this browser even if disabled.
      </p>
      <div className="row">
        <button
          onClick={async () => {
            try {
              if (location.hostname !== "127.0.0.1") throw Error();
              show("Preparing");
              await navigator.serviceWorker.register("/sw.js");
              await Promise.race([
                navigator.serviceWorker.ready,
                new Promise((_, reject) => setTimeout(reject, 15000)),
              ]);
              show("Enabled");
            } catch {
              show("Unavailable");
            }
          }}
        >
          Enable offline
        </button>
        <button
          onClick={async () => {
            await (
              await navigator.serviceWorker?.getRegistration()
            )?.unregister();
            if ("caches" in window)
              for (const k of await caches.keys())
                if (k.startsWith("will-demo-")) await caches.delete(k);
            show("Disabled");
          }}
        >
          Remove offline cache
        </button>
      </div>
    </section>
  );
}
export function Layout() {
  const { ids, hidden, hiddenKey, save, reset } = useLayout();
  return (
    <>
      <section>
        <h2>Workspace</h2>
        <div className="grid">
          <Choice
            name="profile"
            label="Profile"
            options={["Personal", "Professional", "Developer"]}
          />
          <Toggle label="Focus mode" name="focus" />
          <Toggle label="Privacy mode" name="privacy" initial />
        </div>
        <details>
          <summary>Quick access order & visibility</summary>
          {ids.map((id, i) => (
            <div className="row" key={id}>
              {apps.find((a) => a.id === id)?.label}
              <button
                disabled={!i}
                onClick={() => {
                  const copy = [...ids];
                  copy.splice(i - 1, 0, ...copy.splice(i, 1));
                  save(copy);
                }}
              >
                Move up
              </button>
              <button onClick={() => save(ids.filter((k) => k !== id))}>
                Remove
              </button>
            </div>
          ))}
          <div className="row">
            {apps
              .filter((a) => !["settings", "home", ...ids].includes(a.id))
              .map((a) => (
                <button key={a.id} onClick={() => save([...ids, a.id])}>
                  + {a.label}
                </button>
              ))}
            <button onClick={reset}>Reset profile</button>
          </div>
        </details>
        <WidgetSettings />
        <Toggle
          name="drafts"
          label="Keep the latest task or note draft in this tab (unencrypted)"
        />
        <details>
          <summary>Navigation visibility</summary>
          {apps.slice(1, -1).map((a) => (
            <label className="row" key={a.id}>
              <input
                type="checkbox"
                checked={!hidden.includes(a.id)}
                onChange={() =>
                  set(
                    hiddenKey,
                    (hidden.includes(a.id)
                      ? hidden.filter((k) => k !== a.id)
                      : [...hidden, a.id]
                    ).join(","),
                  )
                }
              />
              {a.label}
            </label>
          ))}
        </details>
      </section>
      {!privateBuild && <Offline />}
    </>
  );
}
