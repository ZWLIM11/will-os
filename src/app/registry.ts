import {
  House,
  Orbit,
  Briefcase,
  Library,
  FlaskConical,
  Images,
  Bot,
  Settings,
  Wallet,
  CalendarDays,
  Dumbbell,
  Table,
  ChartCandlestick,
  Popcorn,
  Package,
  MapPin,
  ChartNoAxesCombined,
  ListChecks,
  CodeXml,
  NotebookPen,
  GraduationCap,
  Terminal,
  GitBranch,
  Brain,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { identity } from "../identity";
export type Entry = {
  id: string;
  label: string;
  icon: LucideIcon;
  route: string;
  group?: string;
  phase: number;
};
function item(
  id: string,
  label: string,
  icon: LucideIcon,
  phase = 1,
  group?: string,
): Entry {
  return {
    id,
    label,
    icon,
    phase,
    group,
    route:
      "/app" + (group ? "/" + group : "") + (id === "home" ? "" : "/" + id),
  };
}
export const phase = 6;
export const apps = [
  item("home", "Overview", House),
  item("life", "Life", Orbit),
  item("finance", "Finance", Wallet, 2, "life"),
  item("calendar", "Calendar & tasks", CalendarDays, 2, "life"),
  item("fitness", "Fitness", Dumbbell, 2, "life"),
  item("market", "Market Terminal", ChartCandlestick, 6, "life"),
  item("media", "Entertainment", Popcorn, 5, "life"),
  item("inventory", "Inventory", Package, 5, "life"),
  item("places", "Travel & food", MapPin, 5, "life"),
  item("analytics", "Life Analytics", ChartNoAxesCombined, 6, "life"),
  item("planner", "Personal tools", ListChecks, 5, "life"),
  item("work", "Work", Briefcase),
  item("data-studio", "Data Studio", Table, 3, "work"),
  item("journal", "Work Journal", NotebookPen, 3, "work"),
  item("career", "Career", GraduationCap, 4, "work"),
  item("vault", "Knowledge Vault", Library, 3),
  item("lab", "Developer Lab", FlaskConical),
  item("codex", "Codex Command Center", Terminal, 6, "lab"),
  item("developer", "Developer Studio", CodeXml, 4, "lab"),
  item("projects", "Project Monitor", GitBranch, 4, "lab"),
  item("ai", "AI Studio", Brain, 4, "lab"),
  item("archive", "Archive", Images, 5),
  item("gallery", "Gallery Manager", Images, 5, "archive"),
  item("creative", "Creative Studio", Palette, 5, "archive"),
  item("companion", "Companion", Bot, 6),
  item("settings", "Settings", Settings),
];
export function validate(items: Entry[], url: string) {
  if (
    new Set(items.map((a) => a.id)).size !== items.length ||
    new Set(items.map((a) => a.route)).size !== items.length ||
    new URL(url).href !== "https://me-myself.limziwei2004.workers.dev/"
  )
    throw Error("Invalid registry");
}
validate(apps, identity.url);
