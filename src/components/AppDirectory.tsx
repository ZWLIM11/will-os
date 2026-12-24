import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { apps, phase, type Entry } from "../app/registry";
import { Pin } from "../modules/Controls";
import { useLayout } from "../app/prefs";

const captions: Record<string, string> = {
  life: "Daily routines, spending and plans",
  work: "Data, journal and career",
  lab: "Projects, code and prompts",
  finance: "Track spending and renewals",
  calendar: "Plan tasks and check due dates",
  fitness: "Log workouts and progress",
  market: "Compare prices you enter",
  media: "Track books, shows and games",
  inventory: "Organize items and receipts",
  places: "Save visits and meals",
  analytics: "Review monthly and annual trends",
  planner: "Plan trips and compare options",
  "data-studio": "Explore tables and spreadsheets",
  journal: "Record your workday",
  career: "Track job applications",
  vault: "Collect notes and learning sessions",
  codex: "Review tasks for your PC",
  developer: "Format and inspect code",
  projects: "Track project updates",
  ai: "Organize prompts and templates",
  archive: "Browse photos and files",
  gallery: "Manage Me-Myself photos",
  creative: "Explore design tools",
  companion: "Manage your companion",
  settings: "Preferences, backup and recovery",
};

export function Cards({
  list,
  compact = false,
}: {
  list: Entry[];
  compact?: boolean;
}) {
  const { hidden } = useLayout();
  const visible = list.filter(
    (a) => !hidden.includes(a.id) && !hidden.includes(a.group || "-"),
  );
  if (!visible.length)
    return (
      <p>
        No apps are shown here.{" "}
        <Link to="/app/settings">Customize your layout</Link>
      </p>
    );
  return (
    <ul
      role="list"
      className={"grid app-directory" + (compact ? " shortcuts" : "")}
    >
      {visible.map((a) => (
        <li key={a.id}>
          <Link className="card" to={a.route}>
            <span className="app-symbol">
              <a.icon aria-hidden="true" />
            </span>
            <div>
              <h3>{a.label}</h3>
              {!compact && <span>{captions[a.id]}</span>}
              {a.phase > phase && <span>Planned · Phase {a.phase}</span>}
            </div>
            <ArrowRight aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Directory({ app }: { app: Entry }) {
  return (
    <>
      <div className="directory-title">
        <div>
          <h1 tabIndex={-1}>{app.label}</h1>
          <p>{captions[app.id]}</p>
        </div>
        <svg
          viewBox="0 0 400 148"
          className="directory-art"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          {Array.from({ length: 20 }, (_, i) =>
            app.id === "life" ? (
              <ellipse
                key={i}
                cx="226"
                cy="74"
                rx="134"
                ry="42"
                transform={"rotate(" + (i * 2.25 - 22) + " 226 74)"}
              />
            ) : app.id === "work" ? (
              <path
                key={i}
                transform={"translate(0 " + i * 4 + ")"}
                d="M37 37 154 0l96 32 66-20 80 29-123 29-85-25-67 19Z"
              />
            ) : (
              <path
                key={i}
                transform={"translate(0 " + i * 3 + ")"}
                d={`M0 46 C96 ${-45 + 4 * i} 125 ${158 - 5 * i} 207 48 S329 ${-13 + 6 * i} 400 35`}
              />
            ),
          )}
        </svg>
        <Pin app={app} />
      </div>
      <h2 className="directory-line">Applications</h2>
      <Cards list={apps.filter((a) => a.group === app.id)} />
    </>
  );
}
