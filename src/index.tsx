import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, useLocation } from "react-router-dom";
import {
  Menu,
  Search,
  ArrowUpRight,
  X,
  ArrowRight,
  Globe,
  Settings as Gear,
} from "lucide-react";
import { apps, phase, type Entry } from "./app/registry";
import { identity } from "./identity";
import { Landscape } from "./components/Landscape";
import { usePref } from "./app/prefs";
import "./style.css";
import { OwnerButton, OwnerSession, privateBuild } from "./app/Session";
import Finance from "./modules/Finance";
import Agenda from "./modules/Agenda";
const Fitness = lazy(() => import("./modules/Fitness"));
const Studio = lazy(() => import("./modules/Studio"));
const Journal = lazy(() => import("./modules/Journal"));
const Vault = lazy(() => import("./modules/Vault"));
const Developer = lazy(() => import("./modules/Developer"));
const Projects = lazy(() => import("./modules/Projects"));
const Career = lazy(() => import("./modules/Career"));
const Prompts = lazy(() => import("./modules/Prompts"));
const Archive = lazy(() => import("./modules/Archive"));
const Creative = lazy(() => import("./modules/Creative"));
const Planner = lazy(() => import("./modules/Planner"));
const Companion = lazy(() => import("./modules/Companion"));
const Market = lazy(() => import("./modules/Market"));
const Settings = lazy(() => import("./modules/Settings"));
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section role="alert">
        Unable to load this view. Check browser storage and connection.{" "}
        <a href="/app">Return home</a>
      </section>
    ) : (
      this.props.children
    );
  }
}
function External() {
  return (
    <a href={identity.url} target="_blank" rel="noopener noreferrer">
      <Globe />
      Me-Myself
      <ArrowUpRight />
    </a>
  );
}
function Cards({ list }: { list: Entry[] }) {
  return (
    <div className="grid">
      {list.map((a) => (
        <Link key={a.id} className="card" to={a.route}>
          <a.icon />
          <h3>{a.label}</h3>
          {a.phase > phase ? "Planned · Phase " + a.phase : <ArrowRight />}
        </Link>
      ))}
    </div>
  );
}
import { Daily } from "./modules/Daily";
import { CaptureTools } from "./modules/Capture";
import { useLayout } from "./modules/Layout";
function Overview() {
  const { ids, hidden } = useLayout();
  const focus = usePref("focus") === "true";
  return (
    <>
      <Daily />
      {!focus && (
        <section className="hero">
          <Landscape />
          <small>01 &nbsp; / &nbsp; IDENTITY</small>
          <h2>Me, Myself & I.</h2>
          <p>My world. My rules. My creations.</p>
          <a
            className="primary"
            href={identity.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Explore my universe <ArrowUpRight />
          </a>
        </section>
      )}
      <div className="between">
        <h2>Quick access</h2>
        <a href={identity.url + "#playground"} target="_blank" rel="noreferrer">
          The Playground <ArrowUpRight />
        </a>
      </div>

      <Cards
        list={ids.flatMap((id) =>
          apps.filter((a) => a.id === id && !hidden.includes(id)),
        )}
      />
    </>
  );
}
function Screen({ app }: { app: Entry }) {
  if (app.phase > phase)
    return (
      <section>
        Planned for Phase {app.phase}. <Link to="/app">Back to overview</Link>
      </section>
    );
  switch (app.id) {
    case "companion":
      return <Companion />;
    case "market":
      return <Market />;
    case "archive":
      return <Archive />;
    case "creative":
      return <Creative />;
    case "planner":
      return <Planner />;
    case "developer":
      return <Developer />;
    case "projects":
      return <Projects />;
    case "career":
      return <Career />;
    case "ai":
      return <Prompts />;
    case "data-studio":
      return <Studio />;
    case "journal":
      return <Journal />;
    case "vault":
      return <Vault />;
    case "finance":
      return <Finance />;
    case "calendar":
      return <Agenda />;
    case "fitness":
      return <Fitness />;
    case "home":
      return <Overview />;
    case "settings":
      return <Settings />;
    default:
      return (
        <>
          <h2>Applications</h2>
          <Cards list={apps.filter((a) => a.group === app.id)} />
        </>
      );
  }
}
function Clock() {
  const zone = usePref("zone", "Asia/Kuala_Lumpur");
  const [date, update] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => update(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time>
      {date.toLocaleString("en-GB", {
        timeZone: zone,
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })}
    </time>
  );
}
import { usePermitted } from "./database/scope";
function LocalResults({ query, hidden }: { query: string; hidden: string[] }) {
  const rows = usePermitted(["note", "project", "agenda"]);
  const results = rows
    .filter((r) =>
      Object.values(r.v).join(" ").toLowerCase().includes(query.toLowerCase()),
    )
    .slice(0, 12);
  return (
    <>
      {results.map((r) => {
        const app = apps.find(
          (a) =>
            a.id ===
            (
              {
                note: "vault",
                project: "projects",
                agenda: "calendar",
              } as Record<string, string>
            )[r.kind],
        );
        return app && !hidden.includes(app.id) ? (
          <Link key={r.id} to={app.route + "#" + r.id}>
            {app.label} · {r.v.title}
          </Link>
        ) : null;
      })}
      {!results.length && <p>No matching records</p>}
    </>
  );
}
function Shell() {
  const records = usePref("searchRecords") === "true";
  const hash = useLocation().hash;
  useEffect(() => {
    if (!hash) return;
    let tries = 0;
    const timer = setInterval(() => {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        clearInterval(timer);
      } else if (++tries > 30) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [hash]);
  const path = useLocation().pathname.replace(/\/$/, "") || "/app";
  const app = apps.find((a) => a.route === path);
  const search = useRef<HTMLDialogElement>(null),
    drawer = useRef<HTMLDialogElement>(null);
  const [q, query] = useState(""),
    [online, connection] = useState(navigator.onLine);
  const open = () => {
    query("");
    search.current?.showModal();
  };
  const theme = usePref("theme", "Dark");
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.motion = usePref("motion");
  document.documentElement.dataset.compact = usePref("compact");
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        drawer.current?.close();
        open();
      }
    };
    const check = () => connection(navigator.onLine);
    window.addEventListener("keydown", key);
    window.addEventListener("offline", check);
    window.addEventListener("online", check);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("offline", check);
      window.removeEventListener("online", check);
    };
  }, []);
  useEffect(() => {
    drawer.current?.close();
    search.current?.close();
    document.querySelector("h1")?.focus();
    window.scrollTo(0, 0);
  }, [path]);
  const { hidden } = useLayout();
  const nav = (
    <nav
      onClick={(e) => {
        if ((e.target as Element).closest("a")) drawer.current?.close();
      }}
    >
      <div className="logo">WILL.</div>
      <small>THE SANCTUARY</small>
      {apps
        .filter((a) => !hidden.includes(a.id))
        .map((a) =>
          a.group && ![app?.id, app?.group].includes(a.group) ? null : (
            <div key={a.id}>
              <Link
                className={a.group ? "child" : ""}
                aria-current={path === a.route ? "page" : undefined}
                to={a.route}
              >
                <a.icon />
                {a.label}
                {a.phase > phase && <em>Planned</em>}
              </Link>
              {a.id === "home" && <External />}
            </div>
          ),
        )}
    </nav>
  );
  const hits = apps.filter(
    (a) =>
      !hidden.includes(a.id) && a.label.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <aside>{nav}</aside>
      <dialog ref={drawer} aria-label="Navigation">
        <button aria-label="Close menu" onClick={() => drawer.current?.close()}>
          <X />
        </button>
        {nav}
      </dialog>
      <dialog
        ref={search}
        onClose={() => query("")}
        aria-label="Search workspace"
      >
        <div className="row">
          <input
            autoFocus
            aria-label="Search"
            placeholder={records ? "Find an app or record…" : "Find an app…"}
            value={q}
            onChange={(e) => query(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                search.current?.querySelector("a")?.click();
            }}
          />
          <button
            aria-label="Close search"
            onClick={() => search.current?.close()}
          >
            <X />
          </button>
        </div>
        <nav onClick={() => search.current?.close()}>
          {hits.map((a) => (
            <Link key={a.id} to={a.route}>
              <a.icon />
              {a.label} {a.phase > phase ? "· Planned" : ""}
            </Link>
          ))}
          {"me-myself".includes(q.toLowerCase()) ? (
            <External />
          ) : !hits.length ? (
            records ? null : (
              "No results"
            )
          ) : null}
          {records && q.trim() && (
            <LocalResults query={q.trim()} hidden={hidden} />
          )}
        </nav>
      </dialog>
      <div className="shell">
        <header>
          <button
            className="menu"
            aria-label="Open menu"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu />
          </button>
          <button onClick={open}>
            <Search /> Search <kbd>Ctrl K</kbd>
          </button>
          <span className="grow" />
          <Clock />
          <CaptureTools />
          <OwnerButton />
          <Link to="/app/settings" aria-label="Preferences">
            <Gear />
          </Link>
        </header>
        <main id="main">
          <div className="between">
            <small>THE SANCTUARY &nbsp; / &nbsp; {app?.label}</small>
            <small>
              {online
                ? privateBuild
                  ? "OWNER ONLY"
                  : "LOCAL DEMO"
                : "OFFLINE"}{" "}
              · SYNTHETIC ONLY
            </small>
          </div>
          <h1 tabIndex={-1}>
            {app?.id === "home"
              ? "Welcome, Will."
              : app?.label || "Page unavailable"}
          </h1>
          <Boundary key={path}>
            <Suspense fallback={<p role="status">Loading workspace…</p>}>
              {app ? <Screen app={app} /> : <Link to="/app">Return home</Link>}
            </Suspense>
          </Boundary>
          <footer className="between">
            <small>
              WILL OS &nbsp; / &nbsp; 2.0 dev{" "}
              {privateBuild ? "private" : "local"}
            </small>
            <small>MY WORLD. REDEFINED. &nbsp; MMXXVI</small>
          </footer>
        </main>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <Boundary>
    <OwnerSession>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </OwnerSession>
  </Boundary>,
);
