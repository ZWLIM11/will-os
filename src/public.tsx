import { createRoot } from "react-dom/client";
import { publicPages, identity } from "./identity";
import { Landscape } from "./components/Landscape";
import "./style.css";
const path = location.pathname.replace(/\.html$|\/$/, "") || "/";
const title = publicPages[path as keyof typeof publicPages] ?? publicPages["/"];
createRoot(document.getElementById("root")!).render(
  <main className="public">
    <strong className="logo">WILL.</strong>
    <nav className="row">
      {Object.entries(publicPages).map(([url, label]) => (
        <a href={url} key={url}>
          {url === "/" ? "Home" : label}
        </a>
      ))}
    </nav>
    <section className="hero">
      <Landscape />
      <small>PUBLIC IDENTITY / MMXXVI</small>
      <h1>{title}</h1>
      <p>
        {title === "Gallery"
          ? "No photographs published here yet."
          : title === "The Playground"
            ? "Explore the original site for games and experiments."
            : "I’m Will. Explore my work and creations on Me-Myself."}
      </p>
      <a
        className="primary"
        target="_blank"
        rel="noopener noreferrer"
        href={
          identity.url +
          (title === "The Playground"
            ? "#playground"
            : title === "Portfolio"
              ? "#projects"
              : "")
        }
      >
        Open Me-Myself ↗
      </a>
    </section>
    {title === "The Playground" && (
      <a
        className="primary"
        target="_blank"
        rel="noreferrer"
        href={identity.url + "#board-games"}
      >
        Explore board games ↗
      </a>
    )}
    {title === "Portfolio" && (
      <a
        className="primary"
        target="_blank"
        rel="noreferrer"
        href={identity.url + "projects/makan-mana/"}
      >
        Makan Mana ↗
      </a>
    )}
  </main>,
);
