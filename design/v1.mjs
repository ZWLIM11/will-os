// WILL OS 1.0.0. Only presentation and public destinations cross origins.
export const themes = ["Obsidian", "Ivory", "Silver", "System"];
export const systemHome = "https://will-os.limziwei2004.workers.dev";
export const identityHome = "https://me-myself.limziwei2004.workers.dev/";
export const destinations = [
  ["WILL OS", "/"],
  ["Me-Myself", "#home"],
  ["Portfolio", "#projects"],
  ["Playground", "#playground"],
  ["Reading Room", "#books"],
  ["Gallery", "#photography"],
  ["Gaming Room", "#steam"],
  ["The Sanctuary", "/app"],
];
export function osPath(path, theme) {
  if (!themes.includes(theme) || path === "/app") return path;
  return "/" + theme.toLowerCase() + (path === "/" ? "" : "-" + path.slice(1));
}
export function identityPath(path, theme) {
  const url = new URL(path, identityHome);
  if (url.origin !== new URL(identityHome).origin)
    throw Error("Unknown destination");
  if (themes.includes(theme)) url.searchParams.set("will-theme", theme);
  return url.href;
}
export function canonical(value) {
  return (
    { dark: "Obsidian", light: "Ivory" }[String(value).toLowerCase()] ||
    themes.find((name) => name.toLowerCase() === String(value).toLowerCase()) ||
    "Obsidian"
  );
}
