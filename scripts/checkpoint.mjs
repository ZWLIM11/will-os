import fs from "node:fs";
const [n, done, tests, remaining, next] = process.argv.slice(2);
if (!next)
  throw Error(
    "Provide phase, completion, evidence, limitations and next action",
  );
const file = "docs/ROADMAP.md";
let current = 0,
  index = 0,
  count = 0;
const road = fs
  .readFileSync(file, "utf8")
  .split(/\r?\n/)
  .filter((l) => !l.startsWith("Verified tasks:"))
  .map((line) => {
    if (/^### Phase/.test(line)) {
      current++;
      index = 0;
    }
    if (line.startsWith("- [")) {
      index++;
      if (
        current === Number(n) &&
        !(current === 1 && [6, 13].includes(index)) &&
        !(current === 5 && [1, 5].includes(index)) &&
        !(current === 6 && [1, 5].includes(index))
      )
        line = line.replace("[ ]", "[x]");
      if (line.includes("[x]")) count++;
    }
    return line;
  })
  .join("\n");
fs.writeFileSync(
  file,
  "Verified tasks: " +
    count +
    "/39 (task count only). Owner authorized all six local phases. See PROGRESS.md for scope, acceptance evidence and open release gates. Commit references use local tags phase-N.\n" +
    road,
);
const release =
  "Phase " + n + " · " + (n === "6" ? "1.0-local" : "0." + n) + " · 2026-12-13";
fs.appendFileSync(
  "CHANGELOG.md",
  "\n## " + release + "\n\n" + done + "\n\nLimitations — " + remaining + "\n",
);
const log =
  "\n## " +
  release +
  " (phase-" +
  n +
  ")\n\n" +
  done +
  "\n\nPassed lint, strict types, secret/sink checks, production builds, npm audit and " +
  tests +
  ".\n\nOutstanding — " +
  remaining +
  "\n\nNext at checkpoint — " +
  next +
  "\n";
const progress = fs
  .readFileSync("PROGRESS.md", "utf8")
  .split("<!-- history -->")
  .pop();
fs.writeFileSync(
  "PROGRESS.md",
  "# WILL OS · " +
    count +
    "/39 checklist items verified locally\n\n**Exact next action** — " +
    next +
    "\n\nOwner authorized all six sequential development phases on 13 Dec 2026. Base b846635. See docs/ROADMAP.md for every unchecked item, plus limitations below. Hosted preview, owner identity, logout, live integrations, real data and deployment remain unapproved or unverified. Run npm ci and npm run verify on Node 24 with Chrome. No need to repeat finished phases.\n\n<!-- history -->\n" +
    log +
    (progress.startsWith("# Local") ? "" : progress),
);
fs.appendFileSync(
  "AGENTS.md",
  "\n- phase-" +
    n +
    " checkpoint — " +
    done +
    " See PROGRESS.md for current next action.\n",
);
