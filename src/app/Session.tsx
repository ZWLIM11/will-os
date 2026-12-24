import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { LogOut, ShieldCheck } from "lucide-react";
export const privateBuild = import.meta.env.MODE === "sanctuary";
type Device = {
  id: string;
  label: string;
  last: number;
  expires: number;
  active: boolean;
};
type Session = {
  codexLocal?: boolean;
  provider: "access" | "local" | "owner";
  now: number;
  expires: number;
  absolute?: number;
  remember?: boolean;
  id?: string;
  devices?: Device[];
};
type Challenge = {
  action: string;
  target: string;
  title: string;
  done: (ok: boolean) => void;
};
const Context = createContext<{
  current: Session;
  observation: string;
  minutes: number;
  logout: () => Promise<void>;
  verify: (title: string, action?: string, target?: string) => Promise<boolean>;
} | null>(null);
const signal = "will-owner-logout",
  returnKey = "will.owner.return";
function publish(message: string) {
  const bus = new BroadcastChannel(signal);
  bus.postMessage(message);
  bus.close();
}
async function post(path: string, data: Record<string, string> = {}) {
  const submit = () =>
    fetch("/auth/" + path, {
      method: "POST",
      body: new URLSearchParams({ submit: "1", ...data }),
      redirect: "error",
      cache: "no-store",
      credentials: "same-origin",
      signal: AbortSignal.timeout(15000),
    });
  return navigator.locks
    ? navigator.locks.request("will-owner-mutation", submit)
    : submit();
}
export function useSignedIn() {
  return !!useContext(Context)?.current;
}
export function useFresh() {
  const session = useContext(Context);
  return (title: string) =>
    session ? session.verify(title) : Promise.resolve(!privateBuild);
}
export function useCodexLocal() {
  const current = useContext(Context)?.current;
  return (
    current?.provider === "local" &&
    current.codexLocal === true &&
    location.hostname === "codex.localhost"
  );
}
export function useCodexDesktop() {
  return useHostedOwner();
}
export function useHostedOwner() {
  return (
    useContext(Context)?.current.provider === "owner" &&
    location.protocol === "https:"
  );
}
function ChallengeForm({
  challenge,
  close,
}: {
  challenge: Challenge;
  close: (ok: boolean, refresh?: boolean) => void;
}) {
  const paired = useCodexLocal();
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, report] = useState(""),
    [busy, wait] = useState(false);
  const uncertain = challenge.action === "revoke" && !!error;
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close(false);
      }}
      aria-labelledby="confirm-title"
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || uncertain) return;
          const fields = new FormData(e.currentTarget);
          if (challenge.action === "revoke") e.currentTarget.reset();
          const passphrase = String(fields.get("phrase")),
            next = String(fields.get("next") || "");
          if (next && next !== fields.get("again")) {
            report("New passwords differ.");
            return;
          }
          wait(true);
          try {
            const res = await post(challenge.action, {
              passphrase,
              target: challenge.target,
              next,
            });
            if (res.ok) {
              publish("refresh");
              window.dispatchEvent(new Event("will-refresh"));
              close(true);
              return;
            }
            report(
              res.status === 429
                ? "Too many attempts. Wait a minute."
                : challenge.action === "revoke"
                  ? "Could not confirm sign-out. Check your password and refresh sessions before trying again."
                  : "Could not verify. Check your password and session.",
            );
          } catch {
            report(
              challenge.action === "revoke"
                ? "Could not confirm sign-out. Refresh sessions and check again."
                : "Connection lost. Check the result before trying again.",
            );
          } finally {
            wait(false);
          }
        }}
      >
        <h2 id="confirm-title">{challenge.title}</h2>
        {challenge.action === "revoke" && (
          <p>
            This ends hosted access for the selected session or sessions. Files
            and local records remain on those devices.
          </p>
        )}
        <label>
          {paired ? "Local pairing code" : "Current owner password"}
          <input
            required
            type="password"
            name="phrase"
            disabled={busy || uncertain}
            autoComplete={paired ? "one-time-code" : "current-password"}
            maxLength={256}
          />
        </label>
        {challenge.action === "password" && (
          <>
            <label>
              New password
              <input
                required
                name="next"
                type="password"
                autoComplete="new-password"
                minLength={15}
                maxLength={256}
              />
            </label>
            <label>
              Repeat new password
              <input
                required
                name="again"
                type="password"
                autoComplete="new-password"
              />
            </label>
            <p>This signs out all other devices.</p>
          </>
        )}
        <p role="alert">{error}</p>
        <div className="row dialog-actions">
          <button disabled={busy || uncertain} className="primary">
            Verify and continue
          </button>
          {uncertain && (
            <button
              type="button"
              data-session-check
              disabled={busy}
              onClick={() => close(false, true)}
            >
              Close and refresh sessions
            </button>
          )}
          <button disabled={busy} type="button" onClick={() => close(false)}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
export function OwnerSession({ children }: { children: ReactNode }) {
  const pendingCheck = useRef("");
  const [observation, observe] = useState("");
  const [current, apply] = useState<Session | null>(null),
    [state, status] = useState("Checking owner session…"),
    [minutes, remaining] = useState(0),
    [challenge, ask] = useState<Challenge>();
  const refresh = useRef<() => void>(() => {}),
    lockNow = useRef<(reason: string) => void>(() => {});
  useEffect(() => {
    if (!privateBuild) return;
    let stopped = false,
      version = 0,
      timer = 0,
      expiryTimer = 0,
      lastActivity = 0,
      end = 0,
      monotonicEnd = 0,
      session: Session | undefined;
    const channel = new BroadcastChannel(signal);
    function lock(reason: string) {
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      clearTimeout(expiryTimer);
      try {
        if (/^\/app(?:\/[a-z-]+)*$/.test(location.pathname))
          sessionStorage.setItem(returnKey, location.pathname);
      } catch {
        /* Lock even if the browser refuses storage. */
      }
      apply(null);
      ask(undefined);
      status(
        "Your workspace is locked. " +
          reason +
          (pendingCheck.current
            ? " Session status unknown. Sign in again to review sessions."
            : ""),
      );
      pendingCheck.current = "";
    }
    lockNow.current = lock;
    channel.onmessage = (e) => {
      if (e.data === "lock") lock("Signed out in another tab.");
      else if (e.data === "refresh") void check();
    };
    function tick() {
      if (!session || stopped) return;
      const left = Math.min(end - Date.now(), monotonicEnd - performance.now());
      if (left <= 0) {
        lock(
          session.absolute === session.expires
            ? "Sign-in limit reached."
            : "Session ended or inactive.",
        );
        return;
      }
      remaining(Math.ceil(left / 60000));
    }
    async function check() {
      if (stopped) return;
      const seq = ++version,
        started = Date.now(),
        begin = performance.now();
      try {
        const res = await fetch("/api/session", {
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.timeout(9000),
        });
        if (stopped || seq !== version) return;
        if (!res.ok) {
          lock(
            res.status === 401
              ? "Session expired or revoked."
              : "Could not verify the connection.",
          );
          return;
        }
        const data: Session = await res.json();
        if (stopped || seq !== version) return;
        if (
          !["access", "local", "owner"].includes(data.provider) ||
          !Number.isSafeInteger(data.now) ||
          !Number.isSafeInteger(data.expires) ||
          data.expires <= data.now
        )
          throw Error();
        if (!session) {
          const path = sessionStorage.getItem(returnKey);
          sessionStorage.removeItem(returnKey);
          if (
            location.pathname === "/app" &&
            path &&
            /^\/app(?:\/[a-z-]+)+$/.test(path)
          )
            history.replaceState(null, "", path);
        }
        session = data;
        end = started + (data.expires - data.now);
        monotonicEnd = begin + (data.expires - data.now);
        apply(data);
        const target = pendingCheck.current;
        if (target) {
          pendingCheck.current = "";
          const devices = data.devices;
          const found = devices?.find((d) => d.id === target);
          observe(
            !devices
              ? "Session status unknown. Refresh sessions and check again."
              : target === "others"
                ? devices.some((d) => d.id !== data.id && d.active)
                  ? "Other active sessions are still listed."
                  : "No other active sessions are listed."
                : !found
                  ? "This session is no longer listed."
                  : found.active
                    ? "This session is still listed as active."
                    : "This session is listed as ended.",
          );
        } else observe("");
        tick();
        clearTimeout(expiryTimer);
        clearTimeout(timer);
        expiryTimer = window.setTimeout(
          tick,
          Math.min(Math.max(0, end - Date.now()), 2147483647),
        );
        timer = window.setTimeout(check, 60000);
      } catch {
        if (seq === version) lock("Could not verify the connection.");
      }
    }
    async function renew() {
      if (
        stopped ||
        !session ||
        session.provider === "access" ||
        document.hidden
      )
        return;
      tick();
      if (stopped) return;
      lastActivity = Date.now();
      try {
        const res = await post("activity");
        if (res.ok) publish("refresh");
        await check();
      } catch {
        lock("Could not renew the session.");
      }
    }
    refresh.current = () => void renew();
    function input(e: Event) {
      if (
        e.isTrusted &&
        Date.now() - lastActivity > 30000 &&
        !(
          e.target instanceof Element &&
          e.target.closest(".timeout, [data-session-check]")
        )
      )
        void renew();
    }
    function recheck() {
      if (!document.hidden) {
        tick();
        void check();
      }
    }
    function restore(e: PageTransitionEvent) {
      if (e.persisted) location.reload();
    }
    function hide() {
      document.documentElement.hidden = true;
    }
    function offline() {
      lock("Connection lost. Reconnect to verify access.");
    }
    const events = ["pointerdown", "keydown", "input", "wheel"];
    events.forEach((name) =>
      window.addEventListener(name, input, { passive: true }),
    );
    window.addEventListener("offline", offline);
    window.addEventListener("will-refresh", recheck);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    document.addEventListener("visibilitychange", recheck);
    const clock = window.setInterval(tick, 1000);
    void check();
    return () => {
      stopped = true;
      channel.close();
      clearInterval(clock);
      clearTimeout(timer);
      clearTimeout(expiryTimer);
      events.forEach((name) => window.removeEventListener(name, input));
      window.removeEventListener("offline", offline);
      window.removeEventListener("will-refresh", recheck);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", recheck);
    };
  }, []);
  if (!privateBuild) return children;
  if (!current)
    return (
      <main className="public">
        <div className="logo">WILL.</div>
        <h1>The Sanctuary</h1>
        <p role="status">{state}</p>
        {state.includes("locked") && (
          <a className="primary" href="/app">
            Sign in again
          </a>
        )}
      </main>
    );
  async function logout() {
    if (
      !current ||
      !confirm(
        "Sign out of " +
          (current.provider === "access"
            ? "Cloudflare Access across applications"
            : "this workspace") +
          "? Local records remain on this device.",
      )
    )
      return;
    publish("lock");
    lockNow.current("Signed out.");
    try {
      sessionStorage.removeItem(returnKey);
    } catch {
      /* Storage errors must not prevent server revocation. */
    }
    if (current.provider === "access") {
      location.replace("/cdn-cgi/access/logout");
      return;
    }
    try {
      const response = await post("logout");
      if (!response.ok) throw Error();
      location.replace("/login");
    } catch {
      alert(
        "Sign-out could not be confirmed. Close workspace tabs and clear the site cookies on this device.",
      );
    }
  }
  function verify(title: string, action = "confirm", target = "") {
    if (action === "revoke") observe("");
    if (current?.provider === "access") {
      alert(
        "Fresh verification requires an owner password session. This operation is locked on this Access adapter.",
      );
      return Promise.resolve(false);
    }
    return new Promise<boolean>((done) => ask({ title, action, target, done }));
  }
  return (
    <Context.Provider value={{ current, minutes, logout, verify, observation }}>
      {minutes <= 5 && (
        <div className="timeout" role="alert">
          Workspace locks in {minutes} min.{" "}
          {current.absolute && current.absolute > current.expires ? (
            <button onClick={() => refresh.current()}>Continue working</button>
          ) : (
            <button onClick={logout}>Sign out to sign in again</button>
          )}
        </div>
      )}
      {children}
      {challenge && (
        <ChallengeForm
          challenge={challenge}
          close={(ok, refresh) => {
            challenge.done(ok);
            ask(undefined);
            if (refresh) {
              pendingCheck.current = challenge.target;
              observe("Checking session status…");
              window.dispatchEvent(new Event("will-refresh"));
            }
          }}
        />
      )}
    </Context.Provider>
  );
}
export function OwnerButton() {
  const session = useContext(Context);
  return session ? (
    <button aria-label="Sign out" title="Sign out" onClick={session.logout}>
      <LogOut />
    </button>
  ) : null;
}
const time = (value: number) =>
  new Date(value).toLocaleString("en-MY", {
    timeZone: "Asia/Kuala_Lumpur",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " MYT";
export function Account() {
  const session = useContext(Context),
    [message, report] = useState("");
  if (!session)
    return <>Local demo · No signed-in account. Use synthetic records only.</>;
  const { current, minutes, logout, verify, observation } = session;
  async function revoke(title: string, target: string) {
    report("");
    if (await verify(title, "revoke", target))
      report(
        "Hosted access revoked. Local files and records remain on the device.",
      );
  }
  return (
    <>
      <h3>Security · Session &amp; Devices</h3>
      <div className="row">
        <ShieldCheck />
        Owner verified ·{" "}
        {current.provider === "local"
          ? "Local session"
          : current.provider === "owner"
            ? "Password sign-in"
            : "Cloudflare Access"}
      </div>
      <p>
        Locks at {time(current.expires)} · {Math.floor(minutes / 60)}h{" "}
        {minutes % 60}m left. Sign-out and revocation end hosted access. Files
        and local records remain on the device.
      </p>
      {current.absolute ? (
        <p>
          {current.remember ? "30 days on this trusted device" : "24 hours"}{" "}
          maximum · 2 hours idle · Sign in again by {time(current.absolute)}
        </p>
      ) : (
        <p>Cloudflare controls your session duration.</p>
      )}
      {current.devices?.map((d) => (
        <div className="between" key={d.id}>
          <p>
            <strong>{d.label}</strong> ·{" "}
            {d.id === current.id
              ? "This device"
              : d.active
                ? "Active"
                : "Ended"}
            <br />
            Last used {time(d.last)} · {d.active ? "Expires" : "Ended"}{" "}
            {time(d.expires)}
          </p>
          {d.active && d.id !== current.id && (
            <button onClick={() => revoke("Revoke " + d.label + "?", d.id)}>
              Revoke
            </button>
          )}
        </div>
      ))}
      <div className="row">
        {current.devices && (
          <button
            data-session-check
            onClick={() => {
              report("");
              window.dispatchEvent(new Event("will-refresh"));
            }}
          >
            Refresh sessions
          </button>
        )}
        <button onClick={logout}>Sign out of The Sanctuary</button>
        {current.devices?.some((d) => d.active && d.id !== current.id) && (
          <button onClick={() => revoke("Revoke all other devices?", "others")}>
            Revoke all other devices
          </button>
        )}
        {current.provider === "owner" && (
          <button
            onClick={async () => {
              if (await verify("Change password", "password"))
                report("Password changed. Other devices signed out.");
            }}
          >
            Change password
          </button>
        )}
      </div>
      <p role="status">{message || observation}</p>
    </>
  );
}
