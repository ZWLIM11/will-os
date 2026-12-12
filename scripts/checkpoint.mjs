// Check evidence consistency without awarding credit automatically.
import { readFileSync } from "node:fs";
const read = (path) => readFileSync(path, "utf8");
const roadmap = read("docs/ROADMAP.md");
const tasks = roadmap.match(/^- \[[ x]\]/gm) ?? [];
const completed = tasks.filter((t) => t.includes("[x]")).length;
const fraction = completed + "/" + tasks.length;
if (
  !tasks.length ||
  !roadmap.startsWith("Verified tasks: " + fraction) ||
  !read("PROGRESS.md").split("\n")[0].includes(fraction)
)
  throw Error(
    "Refresh counts in PROGRESS and ROADMAP after reviewing evidence",
  );
for (let phase = 1; phase <= 6; phase++) {
  if (
    !read("AGENTS.md").includes("phase-" + phase + " checkpoint") ||
    !read("CHANGELOG.md").includes("## Phase " + phase + " ·") ||
    !read("PROGRESS.md").includes("(phase-" + phase + ")")
  )
    throw Error("Missing phase documentation");
}
console.log(fraction, "local tasks verified in the tracker");
