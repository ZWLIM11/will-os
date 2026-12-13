import { renderToStaticMarkup } from "react-dom/server";
import {
  ArrowUpRight,
  ArrowRight,
  LockKeyhole,
  Globe2,
  Compass,
} from "lucide-react";
import { identity, publicPages } from "./identity";
import { Panorama, Etching } from "./components/Panorama";

const links = {
  "/": [
    ["Portfolio", "Selected work", "/portfolio", "cube"],
    ["The Playground", "Games & experiments", "/playground", "dice"],
    ["Gallery", "Photography", "/gallery", "land"],
  ],
  "/me-myself": [
    ["About me", "My story", "#about", "land"],
    ["Beyond work", "Books, films & more", "#beyond", "cube"],
    ["Get in touch", "Contact", "#contact", "globe"],
  ],
  "/portfolio": [
    ["Makan Mana", "A place to eat", "projects/makan-mana/", "globe"],
    ["Project index", "Selected projects", "#projects", "cube"],
    ["Experiments", "Interactive work", "explore/", "dice"],
  ],
  "/playground": [
    ["Board games", "Take a seat", "#board-games", "dice"],
    ["The play room", "Minigames", "#playground", "cube"],
    ["The living room", "Explore my space", "#living-room", "land"],
  ],
  "/gallery": [
    ["Through my lens", "Photography", "#photography", "land"],
    ["Beyond", "Life outside work", "#beyond", "globe"],
    ["Explore", "Interactive collection", "explore/", "cube"],
  ],
} as const;

const pages = {
  "/": [
    "WILL OS",
    "A collection of my projects, games and photographs.",
    "Open Me-Myself",
    "",
    "Explore",
  ],
  "/me-myself": [
    "Identity",
    "I’m Will. Get to know my work, interests and life away from the keyboard.",
    "Open Me-Myself",
    "#about",
    "More about me",
  ],
  "/portfolio": [
    "Selected work",
    "A selection of the things I’ve built, from small experiments to everyday tools.",
    "View my projects",
    "#projects",
    "Project directory",
  ],
  "/playground": [
    "Interactive",
    "Pull up a chair for a board game or drop into the play room.",
    "Start playing",
    "#playground",
    "Choose a room",
  ],
  "/gallery": [
    "Photography",
    "A few moments I’ve chosen to share through the lens of Me-Myself.",
    "View photographs",
    "#photography",
    "Public collections",
  ],
} as const;

export function render(path: keyof typeof publicPages) {
  const [eyebrow, blurb, action, anchor, section] = pages[path];
  return renderToStaticMarkup(
    <div className="hub">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="mast">
        <a className="logo" aria-label="WILL OS home" href="/">
          WILL.
        </a>
        <nav aria-label="Public pages">
          {Object.entries(publicPages).map(([href, title]) => (
            <a
              key={href}
              href={href}
              aria-current={href === path ? "page" : undefined}
            >
              {href === "/"
                ? "Home"
                : href === "/playground"
                  ? "Playground"
                  : title}
            </a>
          ))}
        </nav>
        <a className="lock" href="/app">
          <LockKeyhole /> The Sanctuary
        </a>
      </header>
      <main id="main">
        <section className="vista">
          <Panorama />
          <div className="intro">
            <small>
              <span />
              {eyebrow} &nbsp; / &nbsp; MMXXVI
            </small>
            <h1>
              {path === "/" ? (
                <>
                  My World. <i>Redefined.</i>
                </>
              ) : (
                publicPages[path]
              )}
            </h1>
            <p>{blurb}</p>
            <a
              className="primary"
              href={identity.url + anchor}
              rel="noopener noreferrer"
              target="_blank"
            >
              {action}
              <ArrowUpRight />
            </a>
          </div>
          <div className="stamp" aria-hidden="true">
            <Compass />
            WILL &nbsp; / &nbsp; OS
          </div>
        </section>
        <div className="heading">
          <h2>{section}</h2>
          <span />
          <small>01 — 03</small>
        </div>
        <div className="tiles">
          {links[path].map(([title, desc, href, art], i) => {
            const external = path !== "/";
            return (
              <a
                key={href}
                className="tile"
                href={external ? identity.url + href : href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
              >
                <Etching kind={art} />
                <small>0{i + 1}</small>
                {external ? <ArrowUpRight /> : <ArrowRight />}
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </a>
            );
          })}
        </div>
      </main>
      <footer>
        <div>
          <Globe2 /> WILL OS <span> / </span> MMXXVI
        </div>
        <a href="/app">
          <LockKeyhole /> Owner sign-in
        </a>
      </footer>
    </div>,
  );
}
