import { PendingTurn } from "./app/turn";
import "./overview.css";
import "./editor.css";
import "./interactions.css";
import "./actions.css";
import "./inner.css";
import { useEditGuard } from "./app/edits";
import { useRecoveryModel, RecoveryContext } from "./modules/backupStatus";
import { CalendarSession } from "./modules/Calendar";
import { canonical, identityPath } from "../design/v1.mjs";
import {
  Suspense,
  lazy,
  useLayoutEffect,
  useId,
  useEffect,
  useRef,
  useState,
} from "react";
import { Boundary } from "./app/Boundary";
import {
  createBrowserRouter,
  RouterProvider,
  Link,
  useLocation,
} from "react-router-dom";
import {
  Menu,
  ChevronDown,
  House,
  ListChecks,
  Ellipsis,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  Eye,
  EyeOff,
  CircleX,
  Search,
  ArrowUpRight,
  X,
  Globe,
  Settings as Gear,
} from "lucide-react";
import { apps, phase, type Entry } from "./app/registry";

import { SyncProvider } from "./app/Sync";
import { set, usePref } from "./app/prefs";

import { OwnerButton, privateBuild } from "./app/Session";
const Finance = lazy(() => import("./modules/Finance"));
const Agenda = lazy(() => import("./modules/Agenda"));
const Media = lazy(async () => ({
  default: (await import("./modules/Collections")).Entertainment,
}));
const Inventory = lazy(async () => ({
  default: (await import("./modules/Collections")).Inventory,
}));
const Places = lazy(async () => ({
  default: (await import("./modules/Collections")).Places,
}));
const Analytics = lazy(async () => ({
  default: (await import("./modules/Collections")).Analytics,
}));
const Fitness = lazy(() => import("./modules/Fitness"));
const Codex = lazy(() => import("./modules/Codex"));
const Studio = lazy(() => import("./modules/Studio"));
const Journal = lazy(() => import("./modules/Journal"));
const Vault = lazy(() => import("./modules/Vault"));
const Developer = lazy(() => import("./modules/Developer"));
const Projects = lazy(() => import("./modules/Projects"));
const Career = lazy(() => import("./modules/Career"));
const Prompts = lazy(() => import("./modules/Prompts"));
const Archive = lazy(() => import("./modules/Archive"));
const Gallery = lazy(() => import("./modules/Gallery"));
const Creative = lazy(() => import("./modules/Creative"));
const Planner = lazy(() => import("./modules/Planner"));
const Companion = lazy(() => import("./modules/Companion"));
const Market = lazy(() => import("./modules/Market"));
const Settings = lazy(() => import("./modules/Settings"));
function External() {
  const theme = canonical(usePref("theme", "Dark"));
  return (
    <a href={identityPath("", theme)} rel="noopener noreferrer">
      <Globe />
      Me-Myself
      <ArrowUpRight />
    </a>
  );
}
import { Cards, Directory } from "./components/AppDirectory";
import { Daily } from "./modules/Daily";
import { Pin, Alerts } from "./modules/Controls";
import {
  capture,
  captures,
  captureIcons,
  CaptureTools,
} from "./modules/Capture";
import { useLayout } from "./app/prefs";
function Overview() {
  const theme = canonical(usePref("theme", "Dark"));
  const { ids, hidden } = useLayout();
  const focus = usePref("focus") === "true";
  return (
    <>
      <Daily />
      {!focus && (
        <section className="portfolio-line">
          <h2>Portfolio</h2>
          <Link to="/app/archive/gallery">Manage gallery</Link>
          <a href={identityPath("", theme)} rel="noopener noreferrer">
            Open Me-Myself <ArrowUpRight />
          </a>
        </section>
      )}
      <div className="between">
        <h2>Quick access</h2>
        <a href={identityPath("#playground", theme)} rel="noreferrer">
          The Playground <ArrowUpRight />
        </a>
      </div>

      <Cards
        compact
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
    case "gallery":
      return <Gallery />;
    case "creative":
      return <Creative />;
    case "media":
      return <Media />;
    case "inventory":
      return <Inventory />;
    case "places":
      return <Places />;
    case "analytics":
      return <Analytics />;
    case "planner":
      return <Planner />;
    case "codex":
      return <Codex />;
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
      return <Directory app={app} />;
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
  const rows = usePermitted(["note", "project", "agenda", "journal"]);
  const [type, filter] = useState("All");
  const results = rows
    .flatMap((r) => {
      const key = (
          {
            note: "vault",
            project: "projects",
            agenda: "calendar",
            journal: "journal",
          } as Record<string, string>
        )[r.kind],
        app = apps.find((a) => a.id === key);
      if (
        !app ||
        hidden.includes(key) ||
        hidden.includes(app.group || "-") ||
        (type !== "All" && r.kind !== type)
      )
        return [];
      const text = Object.values(r.v).join(" "),
        i = text.toLowerCase().indexOf(query.toLowerCase());
      return i === -1
        ? []
        : [
            <Link key={r.id} to={app.route + "#" + r.id}>
              {app.label} · {r.v.title} ·{" "}
              {text.slice(Math.max(0, i - 15), i + 55)}
            </Link>,
          ];
    })
    .slice(0, 12);
  return (
    <>
      <label>
        Record type
        <select value={type} onChange={(e) => filter(e.target.value)}>
          {["All", "note", "agenda", "journal", "project"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      {results.length ? results : <p>No matching records</p>}
    </>
  );
}
function WorkspaceNav({
  path,
  hidden,
  onNavigate,
}: {
  path: string;
  hidden: string[];
  onNavigate?: () => void;
}) {
  const navId = useId();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const visible = apps.filter(
    (entry) =>
      !hidden.includes(entry.id) && !hidden.includes(entry.group || "-"),
  );
  const link = (entry: Entry) => (
    <Link
      key={entry.id}
      className={entry.group ? "child" : undefined}
      aria-current={path === entry.route ? "page" : undefined}
      to={entry.route}
    >
      <entry.icon aria-hidden="true" />
      {entry.label}
    </Link>
  );
  return (
    <nav
      aria-label="Workspace"
      data-menu-scroll
      onClick={(event) => {
        if ((event.target as Element).closest("a")) onNavigate?.();
      }}
    >
      <div className="logo">WILL.</div>
      <small>THE SANCTUARY</small>
      {visible
        .filter((entry) => !entry.group)
        .map((entry) => {
          const children = visible.filter((child) => child.group === entry.id);
          const active = path.startsWith(entry.route + "/");
          const open = expanded[entry.id] ?? (active || path === entry.route);
          const childId = navId + "-" + entry.id;
          return (
            <div key={entry.id} className="nav-section">
              <div
                className="nav-section-row"
                data-active={active || undefined}
              >
                {link(entry)}
                {!!children.length && (
                  <button
                    type="button"
                    className="nav-disclosure"
                    aria-label={entry.label + " subsections"}
                    aria-expanded={open}
                    aria-controls={childId}
                    onClick={() =>
                      setExpanded({ ...expanded, [entry.id]: !open })
                    }
                  >
                    <ChevronDown aria-hidden="true" />
                  </button>
                )}
              </div>
              {!!children.length && (
                <div className="nav-subsections" id={childId} hidden={!open}>
                  {children.map(link)}
                </div>
              )}
              {entry.id === "home" && <External />}
            </div>
          );
        })}
    </nav>
  );
}
function Shell() {
  useEditGuard();
  const dock = usePref("phoneDock") === "true";
  const records = usePref("searchRecords") === "true";
  const { hash, key: locationKey } = useLocation();
  useEffect(() => {
    if (!hash) return;
    let tries = 0;
    const timer = setInterval(() => {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        if (
          [
            "devices",
            "sessions",
            "transfer",
            "export",
            "recovery",
            "workspace-sync",
          ].includes(el.id)
        ) {
          if (el instanceof HTMLDetailsElement) el.open = true;
          el.tabIndex = -1;
          el.focus({ preventScroll: true });
        }
        el.scrollIntoView();
        clearInterval(timer);
      } else if (++tries > 30) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [hash, locationKey]);
  const path = useLocation().pathname.replace(/\/$/, "") || "/app";
  const app = apps.find((a) => a.route === path);
  const search = useRef<HTMLDialogElement>(null),
    drawer = useRef<HTMLDialogElement>(null);
  const [q, query] = useState(""),
    [online, connection] = useState(navigator.onLine);
  const searchField = useRef<HTMLInputElement>(null);
  const [searching, display] = useState(false);
  const open = () => {
    display(true);
    query("");
    search.current?.showModal();
    search.current?.querySelector("nav")?.scrollTo(0, 0);
    searchField.current?.focus();
  };
  const theme = canonical(usePref("theme", "Dark"));
  document.documentElement.dataset.theme = theme;
  const motion = usePref("motion");
  document.documentElement.dataset.motion = motion;
  document.documentElement.dataset.compact = usePref("compact");
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (document.querySelector("dialog[open]") && !drawer.current?.open)
          return;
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
  const previousPath = useRef(path);
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const changed = previousPath.current !== path;
    previousPath.current = path;
    const content = main.current;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (
      !changed ||
      !content?.animate ||
      motion === "true" ||
      media.matches ||
      hash
    )
      return;
    // Only the new DOM animates. Never snapshot a previous workspace screen.
    const animation = content.animate([{ opacity: 0.78 }, { opacity: 1 }], {
      duration: 170,
      easing: "cubic-bezier(.22,1,.36,1)",
    });
    const stop = () => animation.cancel();
    media.addEventListener("change", stop);
    return () => {
      stop();
      media.removeEventListener("change", stop);
    };
  }, [path, motion, hash]);
  useLayoutEffect(() => {
    drawer.current?.close();
    search.current?.close();
    document.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [path]);
  const { hidden } = useLayout();
  const parent =
    apps.find((item) => item.id === app?.group && !hidden.includes(item.id)) ??
    apps[0];
  const inner = app && app.id !== "home";
  const masked = usePref("privacy", "true") === "true";
  const commands = [
    ...(Object.keys(captures) as (keyof typeof captures)[]).map((type) => ({
      name: "Add " + type.toLowerCase(),
      icon: captureIcons[type],
      run: () => capture(type),
    })),
    {
      name: "Toggle privacy",
      icon: masked ? Eye : EyeOff,
      run: () => set("privacy", String(!masked)),
    },
    {
      name: "Launch games on Me-Myself",
      icon: ArrowUpRight,
      run: () =>
        window.location.assign(identityPath("#playground", canonical(theme))),
    },
  ].filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  function navigateResults(e: React.KeyboardEvent<HTMLDialogElement>) {
    if (
      e.nativeEvent.isComposing ||
      e.keyCode === 229 ||
      !["ArrowUp", "ArrowDown", "Enter"].includes(e.key) ||
      e.target instanceof HTMLSelectElement
    )
      return;
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>("nav a,nav button"),
    );
    if (!items.length) return;
    if (e.key === "Enter") {
      if (e.target instanceof HTMLInputElement) {
        e.preventDefault();
        items[0].click();
      }
      return;
    }
    e.preventDefault();
    const index = items.indexOf(e.target as HTMLElement);
    items[
      index < 0
        ? e.key === "ArrowDown"
          ? 0
          : items.length - 1
        : (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
          items.length
    ].focus();
  }
  const hits = apps.filter(
    (a) =>
      !hidden.includes(a.id) &&
      !hidden.includes(a.group || "-") &&
      a.label.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <aside>
        <WorkspaceNav key={path} path={path} hidden={hidden} />
      </aside>
      <dialog
        className="workspace-menu"
        ref={drawer}
        aria-label="Navigation"
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            e.currentTarget.close();
        }}
      >
        <div className="menu-heading">
          <span>The Sanctuary</span>
          <button
            aria-label="Close menu"
            onClick={() => drawer.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <WorkspaceNav
          key={path}
          path={path}
          hidden={hidden}
          onNavigate={() => drawer.current?.close()}
        />
      </dialog>
      <dialog
        ref={search}
        className="search-palette"
        onClose={(event) => {
          if (event.currentTarget.open) return;
          display(false);
          query("");
        }}
        aria-label="Search workspace"
        onKeyDown={navigateResults}
      >
        <div className="search-controls">
          <Search aria-hidden="true" />
          <input
            ref={searchField}
            autoFocus
            aria-label="Search"
            placeholder={
              records && !masked
                ? "Search apps, actions and records"
                : "Search apps and actions"
            }
            value={q}
            onChange={(e) => {
              query(e.target.value);
              search.current?.querySelector("nav")?.scrollTo(0, 0);
            }}
          />
          {q && (
            <button
              className="icon-control"
              aria-label="Clear search"
              title="Clear search"
              onClick={() => {
                query("");
                searchField.current?.focus();
              }}
            >
              <CircleX aria-hidden="true" />
            </button>
          )}
          <button
            className="icon-control"
            aria-label="Close search"
            title="Close search"
            onClick={() => search.current?.close()}
          >
            <X />
          </button>
        </div>
        <nav
          aria-label="Search results"
          data-menu-scroll
          onClick={(e) => {
            if ((e.target as Element).closest("a")) search.current?.close();
          }}
        >
          {searching && commands.length > 0 && (
            <>
              <small>Actions</small>
              <div className="search-actions">
                {commands.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => {
                      search.current?.close();
                      c.run();
                    }}
                  >
                    <c.icon aria-hidden="true" />
                    {c.name}
                  </button>
                ))}
              </div>
            </>
          )}
          {(hits.length > 0 || "me-myself".includes(q.toLowerCase())) && (
            <small>Apps</small>
          )}
          {hits.map((a) => (
            <Link key={a.id} to={a.route}>
              <a.icon />
              {a.label} {a.phase > phase ? "· Planned" : ""}{" "}
              <ArrowRight className="result-arrow" aria-hidden="true" />
            </Link>
          ))}
          {"me-myself".includes(q.toLowerCase()) ? (
            <External />
          ) : !hits.length ? (
            records || commands.length ? null : (
              "No results"
            )
          ) : null}
          {records && masked && q.trim() && (
            <p>Private results hidden by privacy mode.</p>
          )}
          {records && !masked && q.trim() && (
            <LocalResults query={q.trim()} hidden={hidden} />
          )}
        </nav>
        <div className="search-help" aria-hidden="true">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> Move
          </span>
          <span>
            <kbd>Enter</kbd> Select
          </span>
          <span>
            <kbd>Esc</kbd> Close
          </span>
        </div>
      </dialog>
      <div className={"shell" + (dock ? " phone-dock" : "")}>
        <header>
          <button
            className="menu"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu />
          </button>
          <button
            className="desktop-search"
            aria-haspopup="dialog"
            aria-label="Search"
            aria-keyshortcuts="Control+k Meta+k"
            onClick={open}
          >
            <Search aria-hidden="true" /> <span>Search</span>{" "}
            <kbd aria-hidden="true" data-shortcut="Ctrl K" />
          </button>
          <span className="grow" />
          <Clock />
          <CaptureTools key={path} />
          <Alerts />
          <OwnerButton />
          <Link to="/app/settings" aria-label="Preferences" title="Preferences">
            <Gear />
          </Link>
        </header>
        <main
          ref={main}
          id="main"
          data-module={inner ? app.id : undefined}
          className={
            app?.id === "home"
              ? "today-page"
              : ["calendar", "finance", "vault", "journal"].includes(
                    app?.id || "",
                  )
                ? "editor-page"
                : undefined
          }
        >
          <div className={inner ? "module-path" : "between"}>
            {inner ? (
              <Link to={parent.route} aria-label={"Back to " + parent.label}>
                <ArrowLeft aria-hidden="true" />
                {parent.label}
              </Link>
            ) : (
              <small>THE SANCTUARY &nbsp; / &nbsp; {app?.label}</small>
            )}
            <small>
              {online
                ? privateBuild
                  ? "OWNER ONLY"
                  : "LOCAL DEMO"
                : "OFFLINE"}{" "}
              {app?.id === "gallery" && privateBuild
                ? "· ME-MYSELF GALLERY"
                : app?.id === "codex" && privateBuild
                  ? "· REVIEWED SOURCE ONLY"
                  : "· SAMPLE DATA ONLY"}
            </small>
          </div>
          {inner && !["life", "work", "lab"].includes(app.id) && (
            <div className="module-banner">
              <span className="module-icon">
                <app.icon aria-hidden="true" />
              </span>
              <h1 tabIndex={-1}>{app.label}</h1>
              <Pin app={app} />
            </div>
          )}
          {!app && <h1 tabIndex={-1}>Page unavailable</h1>}
          <Boundary key={path}>
            <Suspense fallback={<p role="status">Loading workspace…</p>}>
              {app ? <Screen app={app} /> : <Link to="/app">Return home</Link>}
            </Suspense>
          </Boundary>
          <footer className="between">
            <small>
              WILL OS &nbsp; / &nbsp; 3.6{" "}
              {privateBuild ? "private workspace" : "local demo"}
            </small>
            {inner ? (
              <button
                className="to-top"
                onClick={() => {
                  main.current
                    ?.querySelector("h1")
                    ?.focus({ preventScroll: true });
                  window.scrollTo({ top: 0, behavior: "instant" });
                }}
              >
                Back to top <ArrowUp aria-hidden="true" />
              </button>
            ) : (
              <small>MY WORLD. REDEFINED. &nbsp; MMXXVI</small>
            )}
          </footer>
        </main>
        {dock && (
          <nav className="phone-nav" aria-label="Phone shortcuts">
            <Link
              to="/app"
              aria-current={app?.id === "home" ? "page" : undefined}
            >
              <House aria-hidden="true" />
              Today
            </Link>
            {!hidden.includes("calendar") && !hidden.includes("life") && (
              <Link
                to="/app/life/calendar"
                aria-current={app?.id === "calendar" ? "page" : undefined}
              >
                <ListChecks aria-hidden="true" />
                Tasks
              </Link>
            )}
            <button onClick={open}>
              <Search aria-hidden="true" />
              Search
            </button>
            <button onClick={() => drawer.current?.showModal()}>
              <Ellipsis aria-hidden="true" />
              More
            </button>
          </nav>
        )}
      </div>
    </>
  );
}

function RoutedWorkspace() {
  const model = useRecoveryModel();
  const pendingTurn = useRef("");
  return (
    <>
      <CalendarSession>
        <RecoveryContext.Provider value={model}>
          <PendingTurn.Provider value={pendingTurn}>
            <SyncProvider>
              <Shell />
            </SyncProvider>
          </PendingTurn.Provider>
        </RecoveryContext.Provider>
      </CalendarSession>
    </>
  );
}

export default function Workspace() {
  const [router] = useState(() =>
    createBrowserRouter([{ path: "*", element: <RoutedWorkspace /> }]),
  );
  useEffect(() => () => router.dispose(), [router]);
  return <RouterProvider router={router} />;
}
