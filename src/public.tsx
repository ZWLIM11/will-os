import { destinations, themes, osPath, identityPath } from "../design/v1.mjs";
import { LayoutGrid, Contrast } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  ArrowUpRight,
  ArrowRight,
  LockKeyhole,
  Globe2,
  Compass,
} from "lucide-react";
import { identity, publicPages, launcher } from "./identity";
import { Panorama, Etching } from "./components/Panorama";

const links = {
  "/me-myself": [
    ["About me", "My story", "#about", "land"],
    ["Beyond work", "Sports and hobbies", "#beyond", "cube"],
    ["Get in touch", "Contact", "#contact", "globe"],
  ],
  "/portfolio": [
    [
      "Makan Mana",
      "Find restaurants and plan a trip",
      "projects/makan-mana/",
      "globe",
    ],
    ["Project index", "Selected projects", "#projects", "cube"],
    ["Explore by interest", "Save a project shortlist", "explore/", "dice"],
  ],
  "/playground": [
    ["Board games", "Take a seat", "#board-games", "dice"],
    ["Playground", "K-means and reaction time", "#playground", "cube"],
    ["Living Room", "Books, board games and Steam", "#living-room", "land"],
  ],
  "/gallery": [
    ["Through my lens", "Photography themes", "#photography", "land"],
    ["Beyond", "Life outside work", "#beyond", "globe"],
    ["Project shortlist", "Browse by interest", "explore/", "cube"],
  ],
} as const;

const pages = {
  "/": [
    "WILL OS",
    "Explore my projects, games and reading list.",
    "Open Me-Myself",
    "",
    "Explore",
  ],
  "/me-myself": [
    "Identity",
    "I’m Lim Ziwei. I go by Will. Here’s what I study, build and play.",
    "Open Me-Myself",
    "#about",
    "More about me",
  ],
  "/portfolio": [
    "Selected work",
    "Explore my projects in interview analysis, football tactics and food discovery.",
    "View my projects",
    "#projects",
    "Project directory",
  ],
  "/playground": [
    "Interactive",
    "Try a clustering experiment, test your reflexes or pick a board game.",
    "Start playing",
    "#playground",
    "Choose a room",
  ],
  "/gallery": [
    "Photography",
    "Explore three versions of the lake at dusk and the subjects I like to photograph.",
    "Explore photography",
    "#photography",
    "Public collections",
  ],
} as const;

function AppCard({
  title,
  summary,
  route,
  icon,
  index,
}: {
  title: string;
  summary: string;
  route: string;
  icon: string;
  index: number;
}) {
  const external = route.startsWith(identity.url);
  return (
    <a
      className="tile"
      data-art={icon}
      data-direction={
        external ? "external" : route === "/app" ? "private" : "forward"
      }
      href={route}
      rel={external ? "noopener noreferrer" : undefined}
    >
      <Etching kind={icon} />
      <small>
        0{index + 1}
        {external ? " · ME-MYSELF" : route === "/app" ? " · PRIVATE" : ""}
      </small>
      <span className="tile-action" aria-hidden="true">
        {external ? (
          <ArrowUpRight />
        ) : route === "/app" ? (
          <LockKeyhole />
        ) : (
          <ArrowRight />
        )}
      </span>
      <div>
        <h3>{title}</h3>
        <p>{summary}</p>
      </div>
    </a>
  );
}
const plates = [
  ["Moonrise", "A pale moon rises above a pine forest beside the lake."],
  ["Blue hour", "Cool blue light crosses a valley at dusk."],
  ["October mist", "Amber evening light falls across the mountain ridges."],
];
export function illustration() {
  return renderToStaticMarkup(<Panorama />).replace(
    "<svg ",
    '<svg xmlns="http://www.w3.org/2000/svg" ',
  );
}
function Gallery() {
  return (
    <section className="prints">
      <h2>Lake studies</h2>
      <p>
        Three colour studies from the WILL OS landscape. Select a print to
        enlarge it.
      </p>
      <div className="tiles">
        {plates.map(([title, alt], i) => (
          <div key={title}>
            <button popoverTarget={"study-" + i}>
              <img
                className={"study-" + i}
                loading="lazy"
                src="/assets/lake.svg"
                alt={alt}
              />
              {title}
            </button>
            <div
              id={"study-" + i}
              role="dialog"
              aria-label={title}
              popover="auto"
            >
              <img
                className={"study-" + i}
                loading="lazy"
                src="/assets/lake.svg"
                alt={alt}
              />
              <p>
                {title} · {alt}
              </p>
              <button popoverTarget={"study-" + i} popoverTargetAction="hide">
                Close print
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
function Portfolio() {
  return (
    <section className="prints">
      <h2>Project notes</h2>
      <details open>
        <summary>WILL OS · Live</summary>
        <p>
          A script-free public home built with React, TypeScript and Vite.
          Cloudflare Workers serves the site and checks access to the private
          workspace.
        </p>
        <img
          src="/assets/public-release.png"
          loading="lazy"
          alt="Earlier WILL OS public release with a moonlit lake and three launch cards."
        />
        <p>
          <a href="/">Open WILL OS</a> ·{" "}
          <a
            href="https://github.com/ZWLIM11/will-os"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>
        </p>
      </details>
      <details>
        <summary>Makan Mana · Live</summary>
        <p>
          Deciding where to eat? Open the food discovery project on Me-Myself.
        </p>
        <a
          rel="noopener noreferrer"
          href={identity.url + "projects/makan-mana/"}
        >
          Try Makan Mana ↗
        </a>
      </details>
    </section>
  );
}
export function render(path: keyof typeof publicPages, theme = "") {
  const cards =
    path === "/"
      ? launcher.filter((entry) => entry.enabled)
      : links[path].map(([title, summary, anchor, icon]) => ({
          title,
          summary,
          icon,
          route: identity.url + anchor,
        }));
  const [eyebrow, blurb, action, anchor, section] = pages[path];
  const markup = renderToStaticMarkup(
    <div className="hub">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header className="mast">
        <a className="logo will-mark" aria-label="WILL OS home" href="/">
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
        <div className="will-tools">
          <button
            className="will-toggle"
            aria-label="Switch application · WILL OS"
            popoverTarget="will-apps"
          >
            <LayoutGrid />
            <span className="will-name">WILL OS</span>
          </button>
          <button
            className="will-toggle"
            aria-label="Choose theme"
            popoverTarget="will-themes"
          >
            <Contrast />
          </button>
          <a className="lock" href="/app">
            <LockKeyhole /> The Sanctuary
          </a>
        </div>
      </header>
      <div popover="auto" className="will-panel" id="will-apps">
        <span className="will-label">Applications</span>
        {destinations.map(([label, href]) => (
          <a
            key={label}
            href={href.startsWith("#") ? identity.url + href : href}
          >
            {label}
          </a>
        ))}
      </div>
      <div popover="auto" className="will-panel" id="will-themes">
        <span className="will-label">Appearance</span>
        {themes.map((name) => (
          <a
            key={name}
            href={osPath(path, name)}
            aria-current={name === (theme || "Obsidian") ? "true" : undefined}
          >
            <span className="will-swatch" data-choice={name} />
            {name}
          </a>
        ))}
      </div>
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
            >
              {action}
              <span className="hero-link-icon" aria-hidden="true">
                <ArrowUpRight />
              </span>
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
          <small>01 — 0{cards.length}</small>
        </div>
        <div className={path === "/" ? "tiles launcher" : "tiles"}>
          {cards.map((card, i) => (
            <AppCard key={card.route} {...card} index={i} />
          ))}
        </div>
        {path === "/gallery" && <Gallery />}
        {path === "/portfolio" && <Portfolio />}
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
  return markup.replace(/href="([^"]+)"/g, (attr, href: string) => {
    if (Object.hasOwn(publicPages, href))
      return 'href="' + osPath(href, theme) + '"';
    if (href.startsWith(identity.url))
      return 'href="' + identityPath(href, theme) + '"';
    return attr;
  });
}
