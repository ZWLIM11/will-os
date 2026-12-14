import { identityHome } from "../design/v1.mjs";
export const identity = {
  label: "Me-Myself",
  url: identityHome,
};
export const publicPages = {
  "/": "My World. Redefined.",
  "/me-myself": "Me-Myself",
  "/portfolio": "Portfolio",
  "/playground": "The Playground",
  "/gallery": "Gallery",
};

// Only approved public destinations and the owner entry belong in this registry.
export const launcher = (
  [
    [
      "identity",
      "Me, Myself & I.",
      "Meet Will",
      "/me-myself",
      "globe",
      "Identity",
    ],
    ["lab", "Portfolio", "Browse my projects", "/portfolio", "cube", "Work"],
    [
      "play",
      "The Playground",
      "Try an experiment or game",
      "/playground",
      "dice",
      "Play",
    ],
    [
      "books",
      "Reading Room",
      "Browse my books",
      identity.url + "#books",
      "cube",
      "Library",
    ],
    [
      "gallery",
      "The Gallery",
      "Explore the lake studies",
      "/gallery",
      "land",
      "Photography",
    ],
    [
      "food",
      "Makan Mana",
      "Find a place to eat",
      identity.url + "projects/makan-mana/",
      "globe",
      "Food",
    ],
    [
      "gaming",
      "Gaming Room",
      "Explore my Steam collection",
      identity.url + "#steam",
      "dice",
      "Play",
    ],
    [
      "owner",
      "The Sanctuary",
      "Enter private workspace",
      "/app",
      "land",
      "Owner",
    ],
  ] as const
).map(([id, title, summary, route, icon, category]) => ({
  id,
  title,
  summary,
  route,
  icon,
  category,
  status: "available",
  enabled: true,
  visibility: id === "owner" ? "private" : "public",
  permission: id === "owner" ? "owner" : "visitor",
}));
if (
  new Set(launcher.map((x) => x.id)).size !== launcher.length ||
  launcher.some(
    (x) =>
      !(x.route in publicPages) &&
      x.route !== "/app" &&
      new URL(x.route).origin !== new URL(identity.url).origin,
  )
)
  throw Error("Unapproved launcher target");
