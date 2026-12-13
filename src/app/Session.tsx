import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { LogOut, ShieldCheck } from "lucide-react";
export const privateBuild = import.meta.env.MODE === "sanctuary";
type Session = { provider: "access" | "local" | "owner"; expires: number };
const Context = createContext<{
  current: Session;
  logout: () => Promise<void>;
} | null>(null);
const signal = "will-owner-logout";
export function OwnerSession({ children }: { children: ReactNode }) {
  const [current, apply] = useState<Session | null>(null);
  const [state, status] = useState("Checking owner session…");
  useEffect(() => {
    if (!privateBuild) return;
    let stopped = false,
      version = 0;
    let timer = 0,
      expiryTimer = 0;
    const controller = new AbortController();
    const channel = new BroadcastChannel(signal);
    function lock() {
      stopped = true;
      clearTimeout(timer);
      clearTimeout(expiryTimer);
      apply(null);
      status("Your workspace is locked.");
    }
    channel.onmessage = lock;
    async function check() {
      if (stopped) return;
      const seq = ++version;
      try {
        const res = await fetch("/api/session", {
          credentials: "same-origin",
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(7000),
          ]),
        });
        if (!res.ok) throw Error();
        const data: Session = await res.json();
        if (
          !["access", "local", "owner"].includes(data.provider) ||
          !Number.isSafeInteger(data.expires) ||
          data.expires <= Date.now()
        )
          throw Error();
        if (stopped || seq !== version) return;
        apply(data);
        clearTimeout(expiryTimer);
        expiryTimer = window.setTimeout(
          lock,
          Math.min(data.expires - Date.now(), 2147483647),
        );
        clearTimeout(timer);
        timer = window.setTimeout(
          check,
          Math.min(60000, data.expires - Date.now()),
        );
      } catch {
        if (!stopped && seq === version) lock();
      }
    }
    function restore(e: PageTransitionEvent) {
      if (e.persisted) location.reload();
    }
    function hide() {
      document.documentElement.hidden = true;
    }
    function refresh() {
      if (!document.hidden) void check();
    }
    window.addEventListener("pageshow", restore);
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", refresh);
    void check();
    return () => {
      stopped = true;
      controller.abort();
      channel.close();
      clearTimeout(expiryTimer);
      clearTimeout(timer);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", refresh);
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
    if (!current) return;
    const access = current.provider === "access";
    if (
      !confirm(
        access
          ? "Sign out of Cloudflare Access across applications? Local records remain on this device."
          : "Sign out of this workspace? Local records remain on this device.",
      )
    )
      return;
    const channel = new BroadcastChannel(signal);
    channel.postMessage("lock");
    channel.close();
    if (access) {
      location.replace("/cdn-cgi/access/logout");
      return;
    }
    try {
      const res = await fetch("/auth/logout", {
        method: "POST",
        redirect: "error",
        credentials: "same-origin",
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw Error();
      location.replace("/login");
    } catch {
      alert(
        "Could not confirm sign-out. Close all workspace tabs and clear the site cookies on this device.",
      );
    }
  }
  return (
    <Context.Provider value={{ current, logout }}>{children}</Context.Provider>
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
export function Account() {
  const session = useContext(Context);
  if (!session)
    return <>Local demo · No signed-in account. Use synthetic records only.</>;
  return (
    <>
      <div className="row">
        <ShieldCheck />
        Owner verified ·{" "}
        {session.current.provider === "local"
          ? "Local session"
          : session.current.provider === "owner"
            ? "Password sign-in"
            : "Cloudflare Access"}
      </div>
      <p>
        Session expires at {new Date(session.current.expires).toLocaleString()}.
        Sign-out leaves this browser’s records in place.
      </p>
      <button onClick={session.logout}>Sign out of The Sanctuary</button>
    </>
  );
}
